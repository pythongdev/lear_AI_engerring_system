// Test sổ câu nhắc nhanh và cửa gửi (QLN-04, ADR-163). Claude viết TRƯỚC khi có package nhacnhanh. Vế tầng 1 (hình chữ,
// cặp ẩn, dấu duy nhất, vai ghi không xoá) ở db/tests/qln04_quick_reminder.sql; ở đây là vế tầng 3.
//
// Hợp đồng Claude chốt trong test này (2026-12-16, trong khung ADR-163), cả năm đường lớp chu_quan:
//   - GET /quick-reminders ⇒ 200 { reminders: QuickReminder[] (chưa ẩn, theo thứ tự tạo), read_at }.
//   - POST /quick-reminders { body } ⇒ 201 QuickReminder. PUT /quick-reminders/{quick_reminder_id} { body } ⇒ 200.
//     POST /quick-reminders/{quick_reminder_id}/hiding (không thân) ⇒ 200 QuickReminder.
//   - QuickReminder: quick_reminder_id, body, created_by_person_id, created_at.
//   - POST /quick-reminders/{quick_reminder_id}/sendings { submission_code } ⇒ 201 QuickReminderSending
//     { quick_reminder_send_id, quick_reminder_id, submission_code, sent_at, messages: StationMessage[] }; cùng dấu cùng câu
//     ⇒ 200 đúng lượt cũ; cùng dấu khác câu ⇒ 409 submission_code_conflict.
//   - Thứ tự xét: hình (400 invalid_request + field body · submission_code · quick_reminder_id) → quyền (403 owner_only,
//     401 unauthenticated) → dấu (chỉ ở gửi) → câu chưa ẩn (404 quick_reminder_not_found ở sửa, ẩn, gửi) → ghi.
//   - Người nhận: mọi người có tài khoản hoat_dong mà không mang cờ chủ quán, kể cả người báo nghỉ hôm nay; mỗi người một
//     tin work_code khac, thân là chữ câu lúc gửi, người gửi là chủ quán.
package nhacnhanh_test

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
	"banhcuon/be/internal/nhacnhanh"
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
	chu   int64
	nv    int64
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

var dem int

// nguoi thêm một người; status rỗng là không có tài khoản, khác rỗng là tài khoản ở trạng thái ấy.
func (k khung) nguoi(t *testing.T, ten string, chu bool, status string) int64 {
	t.Helper()
	id := k.so(t, "INSERT INTO shop.person (display_name, is_owner) VALUES ($1, $2) RETURNING id", ten+" · "+t.Name(), chu)
	if status != "" {
		dem++
		u := fmt.Sprintf("qln04-%d-%d", id, dem)
		role := "quay"
		if chu {
			role = "owner"
		}
		k.so(t, `INSERT INTO shop.account (username, email, requested_display_name, status, person_id, role_code, decided_at,
			decided_by_person_id) VALUES ($1, $1 || '@vi-du.test', $2, $3, $4, $5, now(), $4) RETURNING id`, u, ten, status, id, role)
	}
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
	nhacnhanh.Routes(r, nhacnhanh.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{ctx: ctx, srv: srv, owner: owner}
	k.chu = k.nguoi(t, "test-chủ quán", true, "hoat_dong")
	k.nv = k.nguoi(t, "test-người làm", false, "hoat_dong")
	for _, id := range []int64{k.chu, k.nv} {
		testhelper.Session(t, id)
	}
	return k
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

func (k khung) them(t *testing.T, body string) string {
	t.Helper()
	r := k.goi(t, "POST", "/quick-reminders", k.chu, map[string]any{"body": body})
	canDat(t, r, 201)
	id, ok := r.body["quick_reminder_id"].(float64)
	if !ok || r.body["body"] != body || r.body["created_by_person_id"] != float64(k.chu) || r.body["created_at"] == nil {
		t.Fatalf("thêm câu trả sai: %s", r.raw)
	}
	return fmt.Sprintf("%d", int64(id))
}

func dau(n int) string {
	return fmt.Sprintf("00000000-0000-4000-8000-%012d", time.Now().UnixNano()%1e9*1000+int64(n))
}

func tin(r traVe) []map[string]any {
	var out []map[string]any
	if v, ok := r.body["messages"].([]any); ok {
		for _, m := range v {
			if mm, ok := m.(map[string]any); ok {
				out = append(out, mm)
			}
		}
	}
	return out
}

const nguoiNhanDangLam = `SELECT count(*) FROM shop.account a JOIN shop.person p ON p.id = a.person_id
	WHERE a.status = 'hoat_dong' AND NOT p.is_owner`

func TestI038_NhacNhanhGuiMotCauTaoDungNTinChoNguoiLamDangHoatDong(t *testing.T) {
	k := dung(t)
	nghi := k.nguoi(t, "test-người nghỉ hôm nay", false, "hoat_dong")
	khoa := k.nguoi(t, "test-người bị khoá", false, "khoa")
	khongTK := k.nguoi(t, "test-người chưa có tài khoản", false, "")
	k.so(t, `INSERT INTO shop.leave_notice (person_id, leave_date, submission_code)
		VALUES ($1, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, $2) RETURNING id`, nghi, dau(9))

	cau := k.them(t, "Nhớ rửa nồi canh trước 10 giờ")
	n := k.so(t, nguoiNhanDangLam)
	d := dau(1)
	r := k.goi(t, "POST", "/quick-reminders/"+cau+"/sendings", k.chu, map[string]any{"submission_code": d})
	canDat(t, r, 201)
	if r.body["submission_code"] != d || fmt.Sprint(r.body["quick_reminder_id"]) != cau || r.body["sent_at"] == nil ||
		r.body["quick_reminder_send_id"] == nil {
		t.Fatalf("lượt gửi trả sai: %s", r.raw)
	}
	ms := tin(r)
	if int64(len(ms)) != n {
		t.Fatalf("gửi một câu phải tạo %d tin cho %d người làm đang hoạt động, nhận %d", n, n, len(ms))
	}
	nhan := map[float64]bool{}
	for _, m := range ms {
		if m["body"] != "Nhớ rửa nồi canh trước 10 giờ" || m["work_code"] != "khac" || m["sender_person_id"] != float64(k.chu) {
			t.Fatalf("tin gửi sai thân, mã việc hay người gửi: %v", m)
		}
		id, _ := m["recipient_person_id"].(float64)
		if nhan[id] {
			t.Fatalf("một người nhận hai tin của cùng lượt: %v", id)
		}
		nhan[id] = true
	}
	for ten, id := range map[string]int64{"người nghỉ hôm nay": nghi, "người làm": k.nv} {
		if !nhan[float64(id)] {
			t.Fatalf("%s không nhận tin", ten)
		}
	}
	for ten, id := range map[string]int64{"chủ quán": k.chu, "tài khoản bị khoá": khoa, "người chưa có tài khoản": khongTK} {
		if nhan[float64(id)] {
			t.Fatalf("%s không được nhận tin nhắc nhanh", ten)
		}
	}
	if c := k.so(t, "SELECT count(*) FROM shop.station_message WHERE submission_code LIKE $1 || ':%'", d); c != n {
		t.Fatalf("hộp tin phải có %d tin của lượt, có %d", n, c)
	}
}

func TestI038_NhacNhanhGuiLaiCungDauKhongTaoThem(t *testing.T) {
	k := dung(t)
	cau := k.them(t, "Kiểm lại gas trước khi về")
	khac := k.them(t, "Đóng cửa kho")
	d := dau(2)
	dau1 := k.goi(t, "POST", "/quick-reminders/"+cau+"/sendings", k.chu, map[string]any{"submission_code": d})
	canDat(t, dau1, 201)
	truoc := k.so(t, "SELECT count(*) FROM shop.station_message")
	lai := k.goi(t, "POST", "/quick-reminders/"+cau+"/sendings", k.chu, map[string]any{"submission_code": d})
	canDat(t, lai, 200)
	if lai.body["quick_reminder_send_id"] != dau1.body["quick_reminder_send_id"] {
		t.Fatalf("gửi lại phải trả đúng lượt cũ: %s", lai.raw)
	}
	ids := func(r traVe) string {
		var s []string
		for _, m := range tin(r) {
			s = append(s, fmt.Sprint(m["station_message_id"]))
		}
		sort.Strings(s)
		return strings.Join(s, ",")
	}
	if ids(lai) != ids(dau1) || ids(lai) == "" {
		t.Fatalf("gửi lại phải trả đúng các tin cũ: %s ≠ %s", ids(lai), ids(dau1))
	}
	if sau := k.so(t, "SELECT count(*) FROM shop.station_message"); sau != truoc {
		t.Fatalf("gửi lại cùng dấu tạo thêm %d tin", sau-truoc)
	}
	tuChoi(t, k.goi(t, "POST", "/quick-reminders/"+khac+"/sendings", k.chu, map[string]any{"submission_code": d}), 409,
		"submission_code_conflict", "")
	if c := k.so(t, "SELECT count(*) FROM shop.quick_reminder_send WHERE submission_code = $1", d); c != 1 {
		t.Fatalf("một dấu phải giữ đúng một lượt gửi, có %d", c)
	}
}

func TestQC14_NhacNhanhCauAnKhongGuiKhongSuaKhongHien(t *testing.T) {
	k := dung(t)
	cau := k.them(t, "Lau bàn ngoài hiên")
	giu := k.them(t, "Thay khăn lau")
	an := k.goi(t, "POST", "/quick-reminders/"+cau+"/hiding", k.chu, nil)
	canDat(t, an, 200)
	truoc := k.so(t, "SELECT count(*) FROM shop.station_message")
	tuChoi(t, k.goi(t, "POST", "/quick-reminders/"+cau+"/sendings", k.chu, map[string]any{"submission_code": dau(3)}), 404,
		"quick_reminder_not_found", "")
	if sau := k.so(t, "SELECT count(*) FROM shop.station_message"); sau != truoc {
		t.Fatalf("câu đã ẩn vẫn gửi được %d tin", sau-truoc)
	}
	tuChoi(t, k.goi(t, "PUT", "/quick-reminders/"+cau, k.chu, map[string]any{"body": "Lau bàn"}), 404, "quick_reminder_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/quick-reminders/"+cau+"/hiding", k.chu, nil), 404, "quick_reminder_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/quick-reminders/999999999/sendings", k.chu, map[string]any{"submission_code": dau(4)}), 404,
		"quick_reminder_not_found", "")

	ds := k.goi(t, "GET", "/quick-reminders", k.chu, nil)
	canDat(t, ds, 200)
	list, _ := ds.body["reminders"].([]any)
	var thay []string
	for _, x := range list {
		m, _ := x.(map[string]any)
		thay = append(thay, fmt.Sprint(m["quick_reminder_id"]))
	}
	if ds.body["read_at"] == nil || strings.Contains(","+strings.Join(thay, ",")+",", ","+cau+",") ||
		!strings.Contains(","+strings.Join(thay, ",")+",", ","+giu+",") {
		t.Fatalf("danh sách phải bỏ câu đã ẩn và giữ câu còn lại: %s", ds.raw)
	}
	for i := 1; i < len(thay); i++ {
		var a, b int64
		fmt.Sscan(thay[i-1], &a)
		fmt.Sscan(thay[i], &b)
		if a > b {
			t.Fatalf("danh sách phải theo thứ tự tạo: %s", ds.raw)
		}
	}
}

func TestI018_NhacNhanhSuaVaAnLaSuaCoVet(t *testing.T) {
	k := dung(t)
	cau := k.them(t, "Nhớ mua chanh")
	r := k.goi(t, "PUT", "/quick-reminders/"+cau, k.chu, map[string]any{"body": "Nhớ mua chanh và ớt"})
	canDat(t, r, 200)
	if r.body["body"] != "Nhớ mua chanh và ớt" || fmt.Sprint(r.body["quick_reminder_id"]) != cau {
		t.Fatalf("sửa câu trả sai: %s", r.raw)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'quick_reminder' AND target_row = $1::bigint AND reason = 'nhacnhanh/sua'", cau); n != 1 {
		t.Fatalf("sửa câu phải để đúng một vết lý do nhacnhanh/sua, có %d", n)
	}
	canDat(t, k.goi(t, "POST", "/quick-reminders/"+cau+"/hiding", k.chu, nil), 200)
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'quick_reminder' AND target_row = $1::bigint AND reason = 'nhacnhanh/an'", cau); n != 1 {
		t.Fatalf("ẩn câu phải để đúng một vết lý do nhacnhanh/an, có %d", n)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.quick_reminder WHERE id = $1::bigint AND hidden_by_person_id = $2", cau, k.chu); n != 1 {
		t.Fatal("câu đã ẩn phải ghi người ẩn là chủ quán")
	}
}

func TestQC14_NhacNhanhChiChuQuan(t *testing.T) {
	k := dung(t)
	cau := k.them(t, "Nhắc kiểm két")
	ca := []struct {
		method, path string
		body         any
	}{
		{"GET", "/quick-reminders", nil},
		{"POST", "/quick-reminders", map[string]any{"body": "Câu của người làm"}},
		{"PUT", "/quick-reminders/" + cau, map[string]any{"body": "Sửa của người làm"}},
		{"POST", "/quick-reminders/" + cau + "/hiding", nil},
		{"POST", "/quick-reminders/" + cau + "/sendings", map[string]any{"submission_code": dau(5)}},
	}
	for _, c := range ca {
		t.Run(c.method+" "+c.path, func(t *testing.T) {
			tuChoi(t, k.goi(t, c.method, c.path, k.nv, c.body), 403, "owner_only", "")
			tuChoi(t, k.goi(t, c.method, c.path, 0, c.body), 401, "unauthenticated", "")
		})
	}
	if n := k.so(t, "SELECT count(*) FROM shop.quick_reminder WHERE body LIKE '%của người làm'"); n != 0 {
		t.Fatalf("người làm ghi được %d câu", n)
	}
}

func TestQC14_NhacNhanhTuChoiHinh(t *testing.T) {
	k := dung(t)
	cau := k.them(t, "Nhắc đổ rác")
	dai := strings.Repeat("á", 501)
	ca := []struct {
		ten, method, path string
		body              any
		field             string
	}{
		{"thêm chữ rỗng", "POST", "/quick-reminders", map[string]any{"body": ""}, "body"},
		{"thêm toàn khoảng trắng", "POST", "/quick-reminders", map[string]any{"body": "   "}, "body"},
		{"thêm quá 500 ký tự", "POST", "/quick-reminders", map[string]any{"body": dai}, "body"},
		{"thêm thiếu chữ", "POST", "/quick-reminders", map[string]any{}, "body"},
		{"sửa quá 500 ký tự", "PUT", "/quick-reminders/" + cau, map[string]any{"body": dai}, "body"},
		{"mã câu sai hình", "PUT", "/quick-reminders/abc", map[string]any{"body": "x"}, "quick_reminder_id"},
		{"mã câu không dương", "POST", "/quick-reminders/0/hiding", nil, "quick_reminder_id"},
		{"dấu sai hình", "POST", "/quick-reminders/" + cau + "/sendings", map[string]any{"submission_code": "khong-phai-uuid"}, "submission_code"},
		{"thiếu dấu", "POST", "/quick-reminders/" + cau + "/sendings", map[string]any{}, "submission_code"},
	}
	for _, c := range ca {
		t.Run(c.ten, func(t *testing.T) {
			// Hình xét trước quyền: người làm gửi sai hình cũng nhận invalid_request.
			tuChoi(t, k.goi(t, c.method, c.path, k.nv, c.body), 400, "invalid_request", c.field)
		})
	}
}
