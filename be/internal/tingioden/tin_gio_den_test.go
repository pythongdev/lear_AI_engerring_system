// Test bốn đường tin giờ đến (QLN-02, ADR-160 điểm 3 · 4; I-050). Claude viết TRƯỚC khi có package tingioden. Vế tầng 1
// của I-050 (một tin hiệu lực, chỉ người nhận xác nhận, tin đã thay không nhận xác nhận) đã có ở
// db/tests/qln02_arrival_notice.sql; ở đây là vế tầng 3: ai được gửi, gửi lại không nhân đôi, gửi giờ khác thì thay tin
// cũ, người khác không thấy và không xác nhận được tin, xác nhận không chạm ô có đi làm, và con số báo mỗi giờ.
//
// Hợp đồng Claude chốt trong test này (2026-12-14, trong khung ADR-160):
//   - POST /arrival-notices (tingioden/gui, lớp chu_quan): thân submission_code (UUID), worker_person_id, work_date
//     (YYYY-MM-DD), arrive_at (RFC 3339). Người gửi là người của phiên. Tạo 201, gửi lại 200.
//     Thứ tự xét: hình (400 invalid_request + field) → quyền (403 owner_only) → dấu gửi lại → luật → ghi.
//     Gửi lại cùng dấu, cùng người nhận, ngày và giờ ⇒ 200 đúng tin ấy ở trạng thái hiện tại; cùng dấu khác nội dung ⇒ 409
//     submission_code_conflict. work_date trước hôm nay (lịch Việt Nam) ⇒ 400 field work_date; arrive_at không thuộc
//     work_date theo giờ Việt Nam ⇒ 400 field arrive_at; người nhận không có ⇒ 404 person_not_found. Người nhận đã có tin
//     đang hiệu lực ngày ấy ⇒ tin cũ ghi replaced_at, tin mới được thêm, cùng giao dịch (lời lượt năm).
//   - POST /arrival-notices/{arrival_notice_id}/confirmation (tingioden/xac_nhan, lớp nguoi_quan): không thân. Chỉ người
//     nhận; tin không có hoặc của người khác ⇒ cùng 404 arrival_notice_not_found; tin đã bị thay ⇒ 409
//     arrival_notice_replaced; đã xác nhận ⇒ 200 tin hiện tại, không ghi lại.
//   - GET /arrival-notices?work_date=YYYY-MM-DD (chu_quan): mọi tin của ngày làm ấy, kể cả đã bị thay; sent_at rồi id
//     tăng; read_at là now() database.
//   - GET /arrival-notices/mine (nguoi_quan): tin ĐANG HIỆU LỰC của người của phiên có work_date từ hôm nay trở đi;
//     work_date rồi id tăng.
//   - Mỗi tin: arrival_notice_id, worker_person_id, worker_name, work_date, arrive_at, sent_by_person_id, sent_at,
//     confirmed_at, replaced_at, reminder_count. reminder_count (ADR-160 điểm 4) = số giờ tròn từ sent_at tới now() khi
//     tin chưa bị thay, chưa xác nhận và work_date ≥ hôm nay; còn lại null.
//   - TQ3-19 (ADR-182 điểm 1): thân nhận thêm leave_at (RFC 3339 hoặc null, bỏ được); phải sau arrive_at và thuộc work_date theo
//     giờ Việt Nam ⇒ sai: 400 field leave_at. Mỗi tin trả leave_at|null; cùng dấu mà khác giờ về ⇒ 409.
//   - Không phiên ⇒ 401 unauthenticated ở cả bốn đường.
package tingioden_test

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tingioden"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	ctx          context.Context
	srv          *httptest.Server
	owner        *pgx.Conn
	chu, nv, nv2 int64
	homNay       time.Time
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
	tingioden.Routes(r, tingioden.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{ctx: ctx, srv: srv, owner: owner}
	nguoi := func(ten string, chu bool) int64 {
		return k.so(t, "INSERT INTO shop.person (display_name, is_owner) VALUES ($1, $2) RETURNING id", ten+" · "+t.Name(), chu)
	}
	k.chu = nguoi("test-chủ quán", true)
	k.nv = nguoi("test-người làm", false)
	k.nv2 = nguoi("test-người làm hai", false)
	for _, id := range []int64{k.chu, k.nv, k.nv2} {
		testhelper.Session(t, id)
	}
	var hn string
	if err := k.coVet(func(tx pgx.Tx) error {
		return tx.QueryRow(ctx, "SELECT ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)::text").Scan(&hn)
	}); err != nil {
		t.Fatal(err)
	}
	if k.homNay, err = time.Parse("2006-01-02", hn); err != nil {
		t.Fatal(err)
	}
	return k
}

func (k khung) ngay(n int) string { return k.homNay.AddDate(0, 0, n).Format("2006-01-02") }

// gio trả một mốc RFC 3339 giờ Việt Nam trong ngày hôm nay + n.
func (k khung) gio(n int, hhmm string) string { return k.ngay(n) + "T" + hhmm + ":00+07:00" }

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

func maGui(t *testing.T) string {
	t.Helper()
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		t.Fatal(err)
	}
	b[6] = b[6]&0x0f | 0x40
	b[8] = b[8]&0x3f | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:16])
}

func id(t *testing.T, m map[string]any) int64 {
	t.Helper()
	for _, truong := range []string{"arrival_notice_id", "worker_person_id", "worker_name", "work_date", "arrive_at", "leave_at",
		"sent_by_person_id", "sent_at", "confirmed_at", "replaced_at", "reminder_count"} {
		if _, co := m[truong]; !co {
			t.Fatalf("tin thiếu %q: %v", truong, m)
		}
	}
	return int64(m["arrival_notice_id"].(float64))
}

func danhSach(t *testing.T, r traVe) []map[string]any {
	t.Helper()
	canDat(t, r, 200)
	if _, co := r.body["read_at"]; !co {
		t.Fatalf("thiếu read_at: %s", r.raw)
	}
	raw, _ := r.body["arrival_notices"].([]any)
	out := make([]map[string]any, 0, len(raw))
	for _, x := range raw {
		out = append(out, x.(map[string]any))
	}
	return out
}

func gui(k khung, nguoiNhan int64, ngay, gio, ma string) map[string]any {
	return map[string]any{"submission_code": ma, "worker_person_id": nguoiNhan, "work_date": ngay, "arrive_at": gio}
}

func TestI050_GuiThayVaGuiLai(t *testing.T) {
	k := dung(t)
	soOCong := k.so(t, "SELECT count(*) FROM shop.attendance_day")
	ma := maGui(t)
	mai := k.ngay(1)

	r := k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "05:30"), ma))
	canDat(t, r, 201)
	cu := id(t, r.body)
	if int64(r.body["sent_by_person_id"].(float64)) != k.chu || r.body["confirmed_at"] != nil || r.body["replaced_at"] != nil {
		t.Fatalf("tin mới sai người gửi hoặc trạng thái: %s", r.raw)
	}

	// Gửi lại cùng dấu, cùng nội dung ⇒ 200 đúng tin ấy; cùng dấu khác giờ ⇒ 409.
	r = k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "05:30"), ma))
	canDat(t, r, 200)
	if id(t, r.body) != cu {
		t.Fatalf("gửi lại không trả đúng tin cũ: %s", r.raw)
	}
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "06:00"), ma)), 409, "submission_code_conflict", "")

	// Gửi giờ khác (dấu mới) cho cùng người cùng ngày ⇒ tin mới thay tin cũ.
	r = k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "06:00"), maGui(t)))
	canDat(t, r, 201)
	moi := id(t, r.body)
	ds := danhSach(t, k.goi(t, "GET", "/arrival-notices?work_date="+mai, k.chu, nil))
	if len(ds) != 2 || id(t, ds[0]) != cu || ds[0]["replaced_at"] == nil || id(t, ds[1]) != moi || ds[1]["replaced_at"] != nil {
		t.Fatalf("danh sách ngày không có tin cũ đã thay rồi tin mới: %v", ds)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.attendance_day"); n != soOCong {
		t.Fatalf("gửi tin giờ đến đã ghi attendance_day: %d → %d", soOCong, n)
	}
}

func TestI050_TuChoiKhiGui(t *testing.T) {
	k := dung(t)
	mai := k.ngay(1)
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", 0, gui(k, k.nv, mai, k.gio(1, "05:30"), maGui(t))), 401, "unauthenticated", "")
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.nv, gui(k, k.nv2, mai, k.gio(1, "05:30"), maGui(t))), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "05:30"), "khong-phai-uuid")), 400, "invalid_request", "submission_code")
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, k.ngay(-1), k.gio(-1, "05:30"), maGui(t))), 400, "invalid_request", "work_date")
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(2, "05:30"), maGui(t))), 400, "invalid_request", "arrive_at")
	tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, 9_000_000_000, mai, k.gio(1, "05:30"), maGui(t))), 404, "person_not_found", "")
	tuChoi(t, k.goi(t, "GET", "/arrival-notices?work_date="+mai, k.nv, nil), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "GET", "/arrival-notices?work_date=hom-nay", k.chu, nil), 400, "invalid_request", "work_date")
}

func TestI050_XacNhan(t *testing.T) {
	k := dung(t)
	soOCong := k.so(t, "SELECT count(*) FROM shop.attendance_day")
	mai := k.ngay(1)
	r := k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "05:30"), maGui(t)))
	canDat(t, r, 201)
	cu := id(t, r.body)
	r = k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv, mai, k.gio(1, "06:00"), maGui(t)))
	canDat(t, r, 201)
	moi := id(t, r.body)

	duong := func(n int64) string { return fmt.Sprintf("/arrival-notices/%d/confirmation", n) }
	tuChoi(t, k.goi(t, "POST", duong(moi), 0, nil), 401, "unauthenticated", "")
	tuChoi(t, k.goi(t, "POST", duong(moi), k.nv2, nil), 404, "arrival_notice_not_found", "")
	tuChoi(t, k.goi(t, "POST", duong(9_000_000_000), k.nv, nil), 404, "arrival_notice_not_found", "")
	tuChoi(t, k.goi(t, "POST", duong(cu), k.nv, nil), 409, "arrival_notice_replaced", "")

	r = k.goi(t, "POST", duong(moi), k.nv, nil)
	canDat(t, r, 200)
	luc := r.body["confirmed_at"]
	if luc == nil || r.body["reminder_count"] != nil {
		t.Fatalf("xác nhận không ghi confirmed_at hoặc vẫn còn reminder_count: %s", r.raw)
	}
	r = k.goi(t, "POST", duong(moi), k.nv, nil)
	canDat(t, r, 200)
	if r.body["confirmed_at"] != luc {
		t.Fatalf("xác nhận lần hai đổi confirmed_at: %v → %v", luc, r.body["confirmed_at"])
	}
	if n := k.so(t, "SELECT count(*) FROM shop.attendance_day"); n != soOCong {
		t.Fatalf("xác nhận giờ đến đã ghi attendance_day: %d → %d", soOCong, n)
	}
}

func TestI050_BaoMoiGioVaTinCuaToi(t *testing.T) {
	k := dung(t)
	hom := k.ngay(0)
	// Tin hôm nay gửi cách đây 2 giờ 30 phút, chưa xác nhận ⇒ reminder_count 2.
	cho := k.so(t, `INSERT INTO shop.arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id, sent_at)
		VALUES ($1, $2::date, now(), $3, $4, now() - interval '2 hours 30 minutes') RETURNING id`, k.nv2, hom, maGui(t), k.chu)
	// Tin hôm qua chưa xác nhận ⇒ ngày làm đã qua, không báo.
	k.so(t, `INSERT INTO shop.arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id, sent_at)
		VALUES ($1, $2::date, now() - interval '1 day', $3, $4, now() - interval '30 hours') RETURNING id`, k.nv2, k.ngay(-1), maGui(t), k.chu)
	// Tin hôm nay của nv, đã xác nhận ⇒ không báo.
	xong := k.so(t, `INSERT INTO shop.arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id, sent_at,
		confirmed_at, confirmed_by_person_id) VALUES ($1, $2::date, now(), $3, $4, now() - interval '3 hours', now() - interval '1 hour', $1)
		RETURNING id`, k.nv, hom, maGui(t), k.chu)

	ds := danhSach(t, k.goi(t, "GET", "/arrival-notices?work_date="+hom, k.chu, nil))
	thay := map[int64]any{}
	for _, m := range ds {
		thay[id(t, m)] = m["reminder_count"]
	}
	if thay[cho] != float64(2) || thay[xong] != nil {
		t.Fatalf("reminder_count sai: chờ %v (muốn 2), đã xác nhận %v (muốn null)", thay[cho], thay[xong])
	}
	ds = danhSach(t, k.goi(t, "GET", "/arrival-notices?work_date="+k.ngay(-1), k.chu, nil))
	if len(ds) != 1 || ds[0]["reminder_count"] != nil {
		t.Fatalf("tin của ngày đã qua vẫn báo: %v", ds)
	}

	// Tin của tôi: nv2 chỉ thấy tin hiệu lực từ hôm nay; nv không thấy tin của nv2.
	ds = danhSach(t, k.goi(t, "GET", "/arrival-notices/mine", k.nv2, nil))
	if len(ds) != 1 || id(t, ds[0]) != cho {
		t.Fatalf("tin của tôi sai với nv2: %v", ds)
	}
	for _, m := range danhSach(t, k.goi(t, "GET", "/arrival-notices/mine", k.nv, nil)) {
		if int64(m["worker_person_id"].(float64)) != k.nv {
			t.Fatalf("nv thấy tin của người khác: %v", m)
		}
	}
	tuChoi(t, k.goi(t, "GET", "/arrival-notices/mine", 0, nil), 401, "unauthenticated", "")
}

// TQ3-19 — giờ hẹn về đi cùng tin giờ đến; đổi giờ về là gửi tin mới và người làm xác nhận lại (shop-facts §8.6 điểm 19, I-050).
func TestI050_TQ319_GioHenVeDiCungTin(t *testing.T) {
	k := dung(t)
	mai := k.ngay(1)
	tin := func(ma string, ve any) map[string]any {
		b := gui(k, k.nv, mai, k.gio(1, "05:30"), ma)
		b["leave_at"] = ve
		return b
	}
	for _, sai := range []any{"11:00", "", k.gio(1, "05:30"), k.gio(1, "05:00"), k.gio(2, "00:30"), 5} {
		tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, tin(maGui(t), sai)), 400, "invalid_request", "leave_at")
	}
	bang := func(r traVe, muon string) {
		t.Helper()
		co, err := time.Parse(time.RFC3339, fmt.Sprint(r.body["leave_at"]))
		can, _ := time.Parse(time.RFC3339, muon)
		if err != nil || !co.Equal(can) {
			t.Fatalf("leave_at muốn %s: %s", muon, r.raw)
		}
	}
	ma := maGui(t)
	r := k.goi(t, "POST", "/arrival-notices", k.chu, tin(ma, k.gio(1, "11:00")))
	canDat(t, r, 201)
	cu := id(t, r.body)
	bang(r, k.gio(1, "11:00"))
	r = k.goi(t, "POST", "/arrival-notices", k.chu, tin(ma, k.gio(1, "11:00")))
	canDat(t, r, 200)
	for _, khac := range []any{k.gio(1, "11:30"), nil} {
		tuChoi(t, k.goi(t, "POST", "/arrival-notices", k.chu, tin(ma, khac)), 409, "submission_code_conflict", "")
	}
	r = k.goi(t, "POST", fmt.Sprintf("/arrival-notices/%d/confirmation", cu), k.nv, nil)
	canDat(t, r, 200)
	bang(r, k.gio(1, "11:00"))
	// Đổi giờ về: tin mới thay tin cũ, chờ xác nhận lại.
	r = k.goi(t, "POST", "/arrival-notices", k.chu, tin(maGui(t), k.gio(1, "11:30")))
	canDat(t, r, 201)
	if r.body["confirmed_at"] != nil {
		t.Fatalf("tin đổi giờ về phải chờ xác nhận lại: %s", r.raw)
	}
	cua := danhSach(t, k.goi(t, "GET", "/arrival-notices/mine", k.nv, nil))
	if len(cua) != 1 || id(t, cua[0]) == cu {
		t.Fatalf("người làm chỉ thấy tin mới: %v", cua)
	}
	bang(traVe{body: cua[0]}, k.gio(1, "11:30"))
	ngay := danhSach(t, k.goi(t, "GET", "/arrival-notices?work_date="+mai, k.chu, nil))
	thay := 0
	for _, x := range ngay {
		if x["worker_person_id"] == float64(k.nv) && x["leave_at"] != nil {
			thay++
		}
	}
	if thay != 2 {
		t.Fatalf("cửa đọc theo ngày phải mang giờ hẹn về: %v", ngay)
	}
	// Bỏ trường hay gửi null là tin không hẹn giờ về.
	r = k.goi(t, "POST", "/arrival-notices", k.chu, gui(k, k.nv2, mai, k.gio(1, "05:30"), maGui(t)))
	canDat(t, r, 201)
	if r.body["leave_at"] != nil {
		t.Fatalf("bỏ trường thì leave_at là null: %s", r.raw)
	}
}
