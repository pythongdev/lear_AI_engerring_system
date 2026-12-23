// Test nhận xét phiên bàn (T-521, ADR-173 điểm 4–8). Claude viết TRƯỚC khi có package nhanxet. Vế tầng 1 (hình sao, chữ,
// khoá máy, một lượt hiện hành, ẩn một lần, không xoá) ở db/tests/t520_table_session_feedback.sql; vết chấm lại không người ở
// db/tests/t521_public_rerate_revision.sql; ở đây là vế tầng 3 — hạn, quyền, ai đọc gì.
//
// Hợp đồng: docs/product/3-be/openapi.yaml (tag nhanxet). Thứ tự xét: hình (400 invalid_request + field) → quyền (401
// unauthenticated, 403 owner_only · not_on_counter_duty) → dữ liệu (404 table_session_not_found · …_rating_not_found ·
// …_note_not_found, 409 table_session_feedback_closed · …_already_hidden).
package nhanxet_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sort"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhanxet"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	ctx   context.Context
	srv   *httptest.Server
	owner *pgx.Conn
	chu   int64 // chủ quán
	quay  int64 // người đang đứng quầy
	nv    int64 // nhân viên trạm: không chủ quán, không đứng quầy
	nv2   int64
}

func (k khung) coVet(fn func(pgx.Tx) error) error {
	return pgx.BeginFunc(k.ctx, k.owner, func(tx pgx.Tx) error {
		if _, err := tx.Exec(k.ctx, `WITH co AS (SELECT id FROM shop.person WHERE display_name = 'test-người dựng dữ liệu' ORDER BY id LIMIT 1),
			moi AS (INSERT INTO shop.person (display_name) SELECT 'test-người dựng dữ liệu' WHERE NOT EXISTS (SELECT 1 FROM co) RETURNING id)
			SELECT set_config('shop.actor_person_id', id::text, true), set_config('shop.revision_reason', 'test-dựng dữ liệu', true)
			FROM (SELECT id FROM co UNION ALL SELECT id FROM moi) p`); err != nil {
			return err
		}
		return fn(tx)
	})
}

func (k khung) so(t *testing.T, sql string, args ...any) int64 {
	t.Helper()
	var n int64
	if err := k.coVet(func(tx pgx.Tx) error { return tx.QueryRow(k.ctx, sql, args...).Scan(&n) }); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
	return n
}

func (k khung) chuoi(t *testing.T, sql string, args ...any) string {
	t.Helper()
	var s string
	if err := k.coVet(func(tx pgx.Tx) error { return tx.QueryRow(k.ctx, sql, args...).Scan(&s) }); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
	return s
}

var dem int

func (k khung) nguoi(t *testing.T, ten string, chu bool) int64 {
	t.Helper()
	id := k.so(t, "INSERT INTO shop.person (display_name, is_owner) VALUES ($1, $2) RETURNING id", ten+" · "+t.Name(), chu)
	dem++
	u := fmt.Sprintf("t521-%d-%d", id, dem)
	role := "quay"
	if chu {
		role = "owner"
	}
	k.so(t, `INSERT INTO shop.account (username, email, requested_display_name, status, person_id, role_code, decided_at,
		decided_by_person_id) VALUES ($1, $1 || '@vi-du.test', $2, 'hoat_dong', $3, $4, now(), $3) RETURNING id`, u, ten, id, role)
	testhelper.Session(t, id)
	return id
}

func dung(t *testing.T) khung {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	t.Cleanup(cancel)
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { owner.Close(context.Background()) })
	r := gin.New()
	r.HandleMethodNotAllowed = true
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	nhanxet.Routes(r, nhanxet.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{ctx: ctx, srv: srv, owner: owner}
	k.chu = k.nguoi(t, "test-chủ quán", true)
	k.quay = k.nguoi(t, "test-người quầy", false)
	k.nv = k.nguoi(t, "test-nhân viên trạm", false)
	k.nv2 = k.nguoi(t, "test-nhân viên trạm 2", false)
	if err := k.coVet(func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, "UPDATE shop.counter_duty SET ended_at = now() WHERE ended_at IS NULL"); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, "INSERT INTO shop.counter_duty (person_id, started_at) VALUES ($1, now())", k.quay)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	return k
}

type phien struct {
	id  int64
	ref string
}

// phienMoi dựng một phiên bàn; dong = true thì phiên đã đóng kèm hoá đơn 0 đồng (chỉ phiên đã đóng mới có hoá đơn).
func (k khung) phienMoi(t *testing.T, nhan string, dong bool) phien {
	t.Helper()
	var p phien
	if err := k.coVet(func(tx pgx.Tx) error {
		var ban int64
		if err := tx.QueryRow(k.ctx, "INSERT INTO shop.dining_table (label) VALUES ($1) RETURNING id",
			fmt.Sprintf("test-t521 %s %d", nhan, time.Now().UnixNano())).Scan(&ban); err != nil {
			return err
		}
		status := "open"
		if dong {
			status = "closed"
		}
		if err := tx.QueryRow(k.ctx, "INSERT INTO shop.table_session (status) VALUES ($1) RETURNING id, rating_ref",
			status).Scan(&p.id, &p.ref); err != nil {
			return err
		}
		if _, err := tx.Exec(k.ctx, `INSERT INTO shop.table_session_member (table_session_id, dining_table_id, session_closed)
			VALUES ($1, $2, $3)`, p.id, ban, dong); err != nil {
			return err
		}
		if dong {
			if _, err := tx.Exec(k.ctx, // sale_date ghi rõ theo giờ Việt Nam: mặc định CURRENT_DATE theo múi giờ kết nối lệch ràng buộc
				// bill_sale_date_of_booked_at_check từ 0 giờ tới 7 giờ sáng (thấy khi nhập P4A-01, 2026-12-23).
				"INSERT INTO shop.bill (table_session_id, due_vnd, sale_date) VALUES ($1, 0, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)", p.id); err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		t.Fatal(err)
	}
	return p
}

// ngayHomSau đặt đồng hồ của database lùi về sau một ngày cho tới hết test: phiên mở hôm nay thành phiên của ngày bán trước.
// Đồng hồ vẫn đọc now() của database (ngayban.DongHo), chỉ cộng 24 giờ.
func ngayHomSau(t *testing.T) {
	t.Helper()
	cu := ngayban.DongHo
	ngayban.DongHo = func(ctx context.Context, tx pgx.Tx) (time.Time, error) {
		moc, err := cu(ctx, tx)
		return moc.Add(24 * time.Hour), err
	}
	t.Cleanup(func() { ngayban.DongHo = cu })
}

type traVe struct {
	status int
	raw    string
	body   map[string]any
}

func (k khung) goi(t *testing.T, method, path string, nguoi int64, body any) traVe {
	t.Helper()
	var raw []byte
	if body != nil {
		var err error
		if raw, err = json.Marshal(body); err != nil {
			t.Fatal(err)
		}
	}
	req, err := http.NewRequestWithContext(k.ctx, method, k.srv.URL+path, bytes.NewReader(raw))
	if err != nil {
		t.Fatal(err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if nguoi != 0 {
		req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, nguoi)})
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var buf bytes.Buffer
	_, _ = buf.ReadFrom(res.Body)
	out := traVe{status: res.StatusCode, raw: buf.String(), body: map[string]any{}}
	_ = json.Unmarshal(buf.Bytes(), &out.body)
	t.Logf("%s %s ⇒ %d %s", method, path, out.status, out.raw)
	return out
}

func canDat(t *testing.T, r traVe, status int) {
	t.Helper()
	if r.status != status {
		t.Fatalf("muốn %d, nhận %d %s", status, r.status, r.raw)
	}
}

func tuChoi(t *testing.T, r traVe, status int, code, field string) {
	t.Helper()
	if r.status != status || r.body["code"] != code || (field != "" && r.body["field"] != field) {
		t.Fatalf("muốn %d %s field=%q, nhận %d %s", status, code, field, r.status, r.raw)
	}
}

const (
	mayA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
	mayB = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
	mayC = "cccccccc-cccc-4ccc-8ccc-cccccccccccc"
)

func (k khung) cham(t *testing.T, ref, may string, sao int) traVe {
	t.Helper()
	return k.goi(t, "POST", "/table-session-ratings", 0, map[string]any{"rating_ref": ref, "device_key": may, "stars": sao})
}

func (k khung) ghi(t *testing.T, ai int64, phienID int64, chu string) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/table-sessions/%d/notes", phienID), ai, map[string]any{"body": chu})
}

func soNguyen(v any) int64 {
	f, _ := v.(float64)
	return int64(f)
}

func phienTrong(t *testing.T, r traVe, id int64) map[string]any {
	t.Helper()
	ds, _ := r.body["sessions"].([]any)
	for _, x := range ds {
		m := x.(map[string]any)
		if soNguyen(m["table_session_id"]) == id {
			return m
		}
	}
	return nil
}

func saoTrong(m map[string]any) []int64 {
	var out []int64
	ds, _ := m["ratings"].([]any)
	for _, x := range ds {
		out = append(out, soNguyen(x.(map[string]any)["stars"]))
	}
	sort.Slice(out, func(i, j int) bool { return out[i] < out[j] })
	return out
}

// A1 — hạn chung: phiên mở và phiên đã đóng cùng ngày bán được nhận; sang ngày bán sau, phiên đã đóng bị từ chối ở CẢ cửa
// khách lẫn cửa người quán (cùng một hàm), phiên chưa đóng vẫn nhận; cửa ẩn không xét hạn.
func TestI052_HanChungChoCuaKhachVaCuaNguoiQuan(t *testing.T) {
	k := dung(t)
	mo := k.phienMoi(t, "mở", false)
	dong := k.phienMoi(t, "đóng", true)

	canDat(t, k.cham(t, mo.ref, mayA, 4), 201)
	canDat(t, k.ghi(t, k.nv, mo.id, "bàn này khách khen nước chấm"), 201)
	canDat(t, k.cham(t, dong.ref, mayA, 5), 201)
	canDat(t, k.ghi(t, k.quay, dong.id, "khách về vui"), 201)
	st := k.goi(t, "GET", "/table-session-ratings/"+dong.ref+"?device_key="+mayA, 0, nil)
	canDat(t, st, 200)
	if st.body["can_rate"] != true {
		t.Fatalf("phiên đã đóng cùng ngày bán phải còn hạn: %s", st.raw)
	}
	idSao := k.so(t, "SELECT id FROM shop.table_session_rating WHERE table_session_id = $1 AND replaced_at IS NULL", dong.id)
	idGhi := k.so(t, "SELECT id FROM shop.table_session_note WHERE table_session_id = $1", dong.id)

	ngayHomSau(t)
	tuChoi(t, k.cham(t, dong.ref, mayA, 3), 409, "table_session_feedback_closed", "")
	tuChoi(t, k.cham(t, dong.ref, mayB, 3), 409, "table_session_feedback_closed", "")
	tuChoi(t, k.ghi(t, k.nv, dong.id, "ghi muộn"), 409, "table_session_feedback_closed", "")
	tuChoi(t, k.ghi(t, k.chu, dong.id, "chủ quán ghi muộn"), 409, "table_session_feedback_closed", "")
	st = k.goi(t, "GET", "/table-session-ratings/"+dong.ref+"?device_key="+mayA, 0, nil)
	canDat(t, st, 200)
	if st.body["can_rate"] != false || soNguyen(st.body["my_stars"]) != 5 {
		t.Fatalf("phiên đóng từ ngày bán trước: muốn can_rate false, my_stars 5; nhận %s", st.raw)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.table_session_rating WHERE table_session_id = $1", dong.id); n != 1 {
		t.Fatalf("lượt bị từ chối vẫn ghi: %d dòng", n)
	}
	// Phiên chưa đóng thì chưa hết hạn, kể cả khi mở từ ngày bán trước.
	canDat(t, k.cham(t, mo.ref, mayA, 2), 201)
	canDat(t, k.ghi(t, k.nv, mo.id, "khách ngồi lâu"), 201)
	// Ẩn không có hạn ngày.
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/table-session-ratings/%d/hiding", idSao), k.chu, map[string]any{"reason": "chấm nhầm"}), 200)
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/table-session-notes/%d/hiding", idGhi), k.chu, map[string]any{"reason": "ghi nhầm bàn"}), 200)
}

// A2 — chấm lại cùng máy thay lượt cũ; máy khác thêm lượt; mã lạ; không lộ sao máy khác; chấm lại sau khi bị ẩn thì lượt mới hiện.
func TestI052_ChamLaiCungMayThayLuotCu(t *testing.T) {
	k := dung(t)
	p := k.phienMoi(t, "chấm lại", false)

	r := k.cham(t, p.ref, mayA, 4)
	canDat(t, r, 201)
	if soNguyen(r.body["stars"]) != 4 || r.body["created_at"] == nil || len(r.body) != 2 {
		t.Fatalf("lượt hiện hành chỉ mang stars và created_at: %s", r.raw)
	}
	canDat(t, k.cham(t, p.ref, mayB, 5), 201)
	canDat(t, k.cham(t, p.ref, mayA, 2), 201)

	if got := k.chuoi(t, `SELECT string_agg(stars::text || ':' || (replaced_at IS NOT NULL)::text, ',' ORDER BY id)
		FROM shop.table_session_rating WHERE table_session_id = $1 AND device_key = $2`, p.id, mayA); got != "4:true,2:false" {
		t.Fatalf("máy A: muốn lượt 4 bị thay (số giữ nguyên) và lượt 2 hiện hành, nhận %s", got)
	}
	if n := k.so(t, `SELECT count(*) FROM shop.table_session_rating WHERE table_session_id = $1 AND device_key = $2`, p.id, mayB); n != 1 {
		t.Fatalf("máy B: muốn một lượt, nhận %d", n)
	}
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision v JOIN shop.table_session_rating r ON r.id = v.target_row
		WHERE v.target_table_code = 'table_session_rating' AND r.table_session_id = $1 AND v.person_id IS NULL
		AND v.reason = 'nhanxet/cham_sao'`, p.id); n != 1 {
		t.Fatalf("chấm lại phải để lại một vết không người lý do nhanxet/cham_sao, nhận %d", n)
	}

	st := k.goi(t, "GET", "/table-session-ratings/"+p.ref+"?device_key="+mayA, 0, nil)
	canDat(t, st, 200)
	if st.body["can_rate"] != true || soNguyen(st.body["my_stars"]) != 2 || len(st.body) != 2 {
		t.Fatalf("máy A: muốn {can_rate true, my_stars 2}, nhận %s", st.raw)
	}
	st = k.goi(t, "GET", "/table-session-ratings/"+p.ref+"?device_key="+mayC, 0, nil)
	canDat(t, st, 200)
	if v, co := st.body["my_stars"]; !co || v != nil || len(st.body) != 2 || strings.Contains(st.raw, "5") {
		t.Fatalf("máy C chưa chấm: muốn my_stars null và không thấy sao của máy khác, nhận %s", st.raw)
	}

	la := strings.Repeat("0", 32)
	tuChoi(t, k.cham(t, la, mayA, 3), 404, "table_session_not_found", "")
	tuChoi(t, k.goi(t, "GET", "/table-session-ratings/"+la+"?device_key="+mayA, 0, nil), 404, "table_session_not_found", "")
	tuChoi(t, k.cham(t, "XYZ", mayA, 3), 400, "invalid_request", "rating_ref")
	tuChoi(t, k.cham(t, p.ref, strings.ToUpper(mayA), 3), 400, "invalid_request", "device_key")
	tuChoi(t, k.cham(t, p.ref, mayA, 6), 400, "invalid_request", "stars")
	tuChoi(t, k.cham(t, p.ref, mayA, 0), 400, "invalid_request", "stars")
	tuChoi(t, k.goi(t, "POST", "/table-session-ratings", 0, map[string]any{"rating_ref": p.ref, "device_key": mayA}), 400, "invalid_request", "stars")
	tuChoi(t, k.goi(t, "GET", "/table-session-ratings/"+p.ref, 0, nil), 400, "invalid_request", "device_key")
	tuChoi(t, k.goi(t, "GET", "/table-session-ratings/XYZ?device_key="+mayA, 0, nil), 400, "invalid_request", "rating_ref")

	// Chủ quán ẩn lượt 2 của máy A; máy A chấm lại 3 ⇒ lượt ẩn bị thay, lượt 3 hiện ở cả hai cách đọc.
	idAn := k.so(t, "SELECT id FROM shop.table_session_rating WHERE table_session_id = $1 AND device_key = $2 AND replaced_at IS NULL", p.id, mayA)
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/table-session-ratings/%d/hiding", idAn), k.chu, map[string]any{"reason": "khách chấm thử"}), 200)
	canDat(t, k.cham(t, p.ref, mayA, 3), 201)
	if got := k.chuoi(t, `SELECT (replaced_at IS NOT NULL AND hidden_at IS NOT NULL)::text FROM shop.table_session_rating WHERE id = $1`, idAn); got != "true" {
		t.Fatalf("lượt đã ẩn phải bị thay khi máy chấm lại, nhận %s", got)
	}
	for _, ai := range []int64{k.chu, k.quay} {
		fb := k.goi(t, "GET", "/table-sessions/feedback", ai, nil)
		canDat(t, fb, 200)
		m := phienTrong(t, fb, p.id)
		if m == nil || fmt.Sprint(saoTrong(m)) != "[3 5]" {
			t.Fatalf("người %d: muốn hai lượt hiện hành 3 và 5, nhận %s", ai, fb.raw)
		}
	}
}

// A3 — quyền: ai ghi, ai đọc, ai ẩn, ai thấy dòng ẩn.
func TestI052_QuyenGhiChuDocVaAn(t *testing.T) {
	k := dung(t)
	p := k.phienMoi(t, "quyền", false)
	canDat(t, k.cham(t, p.ref, mayA, 1), 201)
	canDat(t, k.cham(t, p.ref, mayB, 4), 201)

	// Ghi chú: nhân viên trạm ghi được; người viết là người đăng nhập, thân không khai được người.
	r := k.goi(t, "POST", fmt.Sprintf("/table-sessions/%d/notes", p.id), k.nv, map[string]any{"body": "bàn gọi thêm chả", "person_id": k.chu})
	canDat(t, r, 201)
	if soNguyen(r.body["person_id"]) != k.nv || r.body["body"] != "bàn gọi thêm chả" || soNguyen(r.body["table_session_id"]) != p.id {
		t.Fatalf("người viết phải là người đăng nhập: %s", r.raw)
	}
	idGhiNV := soNguyen(r.body["table_session_note_id"])
	canDat(t, k.ghi(t, k.nv2, p.id, "khách để quên mũ"), 201)
	canDat(t, k.ghi(t, k.quay, p.id, "khách trả tiền mặt"), 201)
	canDat(t, k.ghi(t, k.chu, p.id, "khách quen"), 201)
	tuChoi(t, k.ghi(t, 0, p.id, "không đăng nhập"), 401, "unauthenticated", "")
	tuChoi(t, k.ghi(t, k.nv, p.id, "   "), 400, "invalid_request", "body")
	tuChoi(t, k.ghi(t, k.nv, p.id, strings.Repeat("ă", 501)), 400, "invalid_request", "body")
	canDat(t, k.ghi(t, k.nv, p.id, strings.Repeat("ă", 500)), 201)
	tuChoi(t, k.ghi(t, k.nv, 999999999, "phiên không có"), 404, "table_session_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/table-sessions/0/notes", k.nv, map[string]any{"body": "x"}), 400, "invalid_request", "table_session_id")

	// Đọc tất cả: chỉ người đứng quầy và chủ quán.
	tuChoi(t, k.goi(t, "GET", "/table-sessions/feedback", k.nv, nil), 403, "not_on_counter_duty", "")
	tuChoi(t, k.goi(t, "GET", "/table-sessions/feedback", 0, nil), 401, "unauthenticated", "")
	tuChoi(t, k.goi(t, "GET", "/table-sessions/feedback?sale_date=hom-nay", k.quay, nil), 400, "invalid_request", "sale_date")

	// …/mine chỉ trả dòng của người đọc.
	mine := k.goi(t, "GET", "/table-session-notes/mine", k.nv, nil)
	canDat(t, mine, 200)
	ds, _ := mine.body["notes"].([]any)
	if len(ds) != 2 {
		t.Fatalf("nhân viên trạm viết hai ghi chú, nhận %s", mine.raw)
	}
	for _, x := range ds {
		if strings.Contains(fmt.Sprint(x), "khách để quên mũ") || strings.Contains(fmt.Sprint(x), "khách quen") {
			t.Fatalf("…/mine lộ ghi chú của người khác: %s", mine.raw)
		}
	}
	tuChoi(t, k.goi(t, "GET", "/table-session-notes/mine", 0, nil), 401, "unauthenticated", "")

	// Ẩn: chỉ chủ quán; lý do 1…500 có chữ; ẩn lại ⇒ …_already_hidden; mã không có ⇒ …_not_found.
	idSaoA := k.so(t, "SELECT id FROM shop.table_session_rating WHERE table_session_id = $1 AND device_key = $2", p.id, mayA)
	anSao := fmt.Sprintf("/table-session-ratings/%d/hiding", idSaoA)
	anGhi := fmt.Sprintf("/table-session-notes/%d/hiding", idGhiNV)
	ly := map[string]any{"reason": "khách chấm nhầm bàn"}
	tuChoi(t, k.goi(t, "POST", anSao, k.quay, ly), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", anSao, k.nv, ly), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", anGhi, k.quay, ly), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", anSao, 0, ly), 401, "unauthenticated", "")
	tuChoi(t, k.goi(t, "POST", anSao, k.chu, map[string]any{"reason": "  "}), 400, "invalid_request", "reason")
	tuChoi(t, k.goi(t, "POST", anGhi, k.chu, map[string]any{"reason": strings.Repeat("a", 501)}), 400, "invalid_request", "reason")
	tuChoi(t, k.goi(t, "POST", "/table-session-ratings/abc/hiding", k.chu, ly), 400, "invalid_request", "table_session_rating_id")
	tuChoi(t, k.goi(t, "POST", "/table-session-ratings/999999999/hiding", k.chu, ly), 404, "table_session_rating_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/table-session-notes/999999999/hiding", k.chu, ly), 404, "table_session_note_not_found", "")
	r = k.goi(t, "POST", anSao, k.chu, ly)
	canDat(t, r, 200)
	if r.body["hidden_reason"] != "khách chấm nhầm bàn" || soNguyen(r.body["hidden_by_person_id"]) != k.chu || r.body["hidden_at"] == nil {
		t.Fatalf("ẩn phải ghi lúc, người, lý do: %s", r.raw)
	}
	tuChoi(t, k.goi(t, "POST", anSao, k.chu, ly), 409, "table_session_rating_already_hidden", "")
	r = k.goi(t, "POST", anGhi, k.chu, map[string]any{"reason": "ghi sai phiên"})
	canDat(t, r, 200)
	tuChoi(t, k.goi(t, "POST", anGhi, k.chu, ly), 409, "table_session_note_already_hidden", "")
	if got := k.chuoi(t, "SELECT body FROM shop.table_session_note WHERE id = $1", idGhiNV); got != "bàn gọi thêm chả" {
		t.Fatalf("ẩn không được đổi chữ: %s", got)
	}

	// Người đứng quầy không thấy dòng ẩn; chủ quán thấy kèm ai · lúc · lý do.
	fb := k.goi(t, "GET", "/table-sessions/feedback", k.quay, nil)
	canDat(t, fb, 200)
	m := phienTrong(t, fb, p.id)
	if m == nil || fmt.Sprint(saoTrong(m)) != "[4]" || strings.Contains(fb.raw, "bàn gọi thêm chả") || strings.Contains(fb.raw, "khách chấm nhầm bàn") {
		t.Fatalf("người đứng quầy không được thấy dòng ẩn: %s", fb.raw)
	}
	if ghi, _ := m["notes"].([]any); len(ghi) != 4 {
		t.Fatalf("người đứng quầy: muốn bốn ghi chú chưa ẩn, nhận %d", len(ghi))
	}
	if len(m["tables"].([]any)) != 1 || m["opened_at"] == nil {
		t.Fatalf("phiên phải mang bàn và giờ mở: %v", m)
	}
	if v, co := m["closed_at"]; !co || v != nil {
		t.Fatalf("phiên chưa đóng: closed_at phải null, nhận %v", v)
	}
	fb = k.goi(t, "GET", "/table-sessions/feedback", k.chu, nil)
	canDat(t, fb, 200)
	m = phienTrong(t, fb, p.id)
	if m == nil || fmt.Sprint(saoTrong(m)) != "[1 4]" {
		t.Fatalf("chủ quán thấy cả lượt ẩn: %s", fb.raw)
	}
	var thayLyDo bool
	for _, x := range m["ratings"].([]any) {
		v := x.(map[string]any)
		if soNguyen(v["stars"]) == 1 {
			thayLyDo = v["hidden_reason"] == "khách chấm nhầm bàn" && soNguyen(v["hidden_by_person_id"]) == k.chu && v["hidden_at"] != nil
		}
	}
	if !thayLyDo || !strings.Contains(fb.raw, "ghi sai phiên") {
		t.Fatalf("chủ quán phải thấy dòng ẩn kèm ai · lúc · lý do: %s", fb.raw)
	}
	if ghi, _ := m["notes"].([]any); len(ghi) != 5 {
		t.Fatalf("chủ quán: muốn năm ghi chú (một đã ẩn), nhận %d", len(ghi))
	}

	// Phiên đã đóng có giờ đóng; phiên không sao, không ghi chú không hiện.
	dong := k.phienMoi(t, "đóng có giờ", true)
	trong := k.phienMoi(t, "trống", true)
	canDat(t, k.cham(t, dong.ref, mayC, 5), 201)
	fb = k.goi(t, "GET", "/table-sessions/feedback", k.chu, nil)
	if m = phienTrong(t, fb, dong.id); m == nil || m["closed_at"] == nil {
		t.Fatalf("phiên đã đóng phải có closed_at: %s", fb.raw)
	}
	if phienTrong(t, fb, trong.id) != nil {
		t.Fatalf("phiên không có sao hay ghi chú không hiện: %s", fb.raw)
	}
	// Ngày bán khác: rỗng.
	fb = k.goi(t, "GET", "/table-sessions/feedback?sale_date=2000-01-01", k.chu, nil)
	canDat(t, fb, 200)
	if ds, _ := fb.body["sessions"].([]any); len(ds) != 0 || fb.body["sale_date"] != "2000-01-01" {
		t.Fatalf("ngày bán không có phiên: %s", fb.raw)
	}
}
