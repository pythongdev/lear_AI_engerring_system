// Test nhịp trả và sổ tiền công chủ quán điền (QLN-06, ADR-166, I-051). Claude viết TRƯỚC khi có package tiencong. Vế tầng 1
// (số > 0, tuần thứ Bảy, một dòng sống mỗi kỳ, không dòng của chủ quán, dòng đã bỏ không đổi, không xoá) ở
// db/tests/qln06_wage_entry.sql; ở đây là vế tầng 3.
//
// Hợp đồng Claude chốt trong test này (2026-12-17, trong khung ADR-166), cả năm đường lớp chu_quan:
//   - PUT /pay-rhythms/{person_id} { pay_rhythm: "theo_ngay" | "theo_thang" | null } ⇒ 200 PayRhythm (tiencong/dat_nhip_tra).
//     Thiếu khoá pay_rhythm hay giá trị lạ ⇒ 400 invalid_request field pay_rhythm. Đặt đúng nhịp đang có ⇒ 200, không vết.
//   - POST /wage-entries { worker_person_id, period_date, amount_vnd } ⇒ 201 WageEntry (tiencong/ghi). Loại kỳ theo nhịp của
//     người lúc ghi (theo_ngay → "ngay", theo_thang → "tuan"); client không gửi loại kỳ.
//   - PUT /wage-entries/{wage_entry_id} { amount_vnd, reason } ⇒ 200 WageEntry (tiencong/sua). Lý do vào vết.
//   - POST /wage-entries/{wage_entry_id}/voiding { reason } ⇒ 200 WageEntry có voided_at (tiencong/bo). Lý do vào vết.
//   - GET /wage-book?from=YYYY-MM-DD&to=YYYY-MM-DD ⇒ 200 WageBook { from, to, people, entries, read_at }: people là mọi
//     người không phải chủ quán (display_name, id tăng) mang pay_rhythm|null; entries là dòng chưa bỏ có period_date trong
//     khoảng, theo period_date rồi id. Không trường tổng nào.
//   - PayRhythm: person_id, display_name, pay_rhythm|null. WageEntry: wage_entry_id, worker_person_id, worker_name,
//     period_kind, period_date, amount_vnd, created_by_person_id, created_at, voided_at|null.
//   - Thứ tự xét: hình (400 invalid_request + field) → quyền (403 owner_only, 401 unauthenticated) → dữ liệu.
//     Hình: person_id · worker_person_id · wage_entry_id số nguyên ≥ 1; period_date · from · to là ngày YYYY-MM-DD;
//     amount_vnd số nguyên > 0; reason có chữ, tối đa 500 ký tự; to < from hay khoảng quá 62 ngày ⇒ field to.
//     Dữ liệu: người không có ⇒ 404 person_not_found; người là chủ quán ⇒ 400 field person_id / worker_person_id;
//     người chưa có nhịp ⇒ 409 pay_rhythm_not_set; period_date sau hôm nay (lịch Việt Nam) hay người trả tháng mà không
//     phải thứ Bảy ⇒ 400 field period_date; đã có dòng sống cùng kỳ ⇒ 409 wage_entry_exists; dòng không có hay đã bỏ ⇒
//     404 wage_entry_not_found.
package tiencong_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tiencong"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	ctx   context.Context
	srv   *httptest.Server
	owner *pgx.Conn
	chu   int64
	lan   int64 // trả theo ngày
	minh  int64 // trả theo tháng
	hoa   int64 // chưa đặt nhịp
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
	u := fmt.Sprintf("qln06-%d-%d", id, dem)
	role := "quay"
	if chu {
		role = "owner"
	}
	k.so(t, `INSERT INTO shop.account (username, email, requested_display_name, status, person_id, role_code, decided_at,
		decided_by_person_id) VALUES ($1, $1 || '@vi-du.test', $2, 'hoat_dong', $3, $4, now(), $3) RETURNING id`, u, ten, id, role)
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
	tiencong.Routes(r, tiencong.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{ctx: ctx, srv: srv, owner: owner}
	k.chu = k.nguoi(t, "test-chủ quán", true)
	k.lan = k.nguoi(t, "test-Lan", false)
	k.minh = k.nguoi(t, "test-Minh", false)
	k.hoa = k.nguoi(t, "test-Hoa", false)
	for _, id := range []int64{k.chu, k.lan, k.minh, k.hoa} {
		testhelper.Session(t, id)
	}
	k.so(t, "UPDATE shop.person SET pay_rhythm_code = 'theo_ngay' WHERE id = $1 RETURNING id", k.lan)
	k.so(t, "UPDATE shop.person SET pay_rhythm_code = 'theo_thang' WHERE id = $1 RETURNING id", k.minh)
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

// homNay trả hôm nay theo lịch Việt Nam, và lui(n) trả hôm nay − n ngày.
func (k khung) homNay(t *testing.T) string {
	return k.chuoi(t, "SELECT to_char((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD')")
}
func (k khung) lui(t *testing.T, n int) string {
	return k.chuoi(t, "SELECT to_char((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - $1::int, 'YYYY-MM-DD')", n)
}

// thuBayGanNhat trả thứ Bảy gần nhất không sau hôm nay (lịch Việt Nam).
func (k khung) thuBayGanNhat(t *testing.T) string {
	return k.chuoi(t, `SELECT to_char(d - ((extract(isodow FROM d)::int + 1) % 7), 'YYYY-MM-DD')
		FROM (SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS d) x`)
}

func (k khung) ghi(t *testing.T, nguoi int64, ngay string, so int64) string {
	t.Helper()
	r := k.goi(t, "POST", "/wage-entries", k.chu, map[string]any{"worker_person_id": nguoi, "period_date": ngay, "amount_vnd": so})
	canDat(t, r, 201)
	id, ok := r.body["wage_entry_id"].(float64)
	if !ok || r.body["worker_person_id"] != float64(nguoi) || r.body["period_date"] != ngay || r.body["amount_vnd"] != float64(so) ||
		r.body["created_by_person_id"] != float64(k.chu) || r.body["created_at"] == nil || r.body["voided_at"] != nil ||
		!strings.HasPrefix(fmt.Sprint(r.body["worker_name"]), "test-") {
		t.Fatalf("ghi tiền công trả sai: %s", r.raw)
	}
	return fmt.Sprintf("%d", int64(id))
}

// Acceptance: người không phải chủ quán bị owner_only ở cả năm đường; không phiên bị unauthenticated.
func TestQC14_TienCongNguoiKhongPhaiChuQuanBiOwnerOnly(t *testing.T) {
	k := dung(t)
	dong := k.ghi(t, k.lan, k.lui(t, 1), 250000)
	hom := k.homNay(t)
	ca := []struct {
		method, path string
		body         any
	}{
		{"GET", "/wage-book?from=" + hom + "&to=" + hom, nil},
		{"PUT", fmt.Sprintf("/pay-rhythms/%d", k.hoa), map[string]any{"pay_rhythm": "theo_ngay"}},
		{"POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": hom, "amount_vnd": 1000}},
		{"PUT", "/wage-entries/" + dong, map[string]any{"amount_vnd": 1, "reason": "người làm sửa"}},
		{"POST", "/wage-entries/" + dong + "/voiding", map[string]any{"reason": "người làm bỏ"}},
	}
	for _, c := range ca {
		t.Run(c.method+" "+c.path, func(t *testing.T) {
			tuChoi(t, k.goi(t, c.method, c.path, k.lan, c.body), 403, "owner_only", "")
			tuChoi(t, k.goi(t, c.method, c.path, 0, c.body), 401, "unauthenticated", "")
		})
	}
	if n := k.so(t, "SELECT count(*) FROM shop.wage_entry WHERE worker_person_id = $1", k.lan); n != 1 {
		t.Fatalf("người làm ghi được dòng tiền công: còn %d dòng", n)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.wage_entry WHERE id = $1::bigint AND amount_vnd = 250000 AND voided_at IS NULL", dong); n != 1 {
		t.Fatal("người làm sửa hay bỏ được dòng tiền công")
	}
	if n := k.so(t, "SELECT count(*) FROM shop.person WHERE id = $1 AND pay_rhythm_code IS NULL", k.hoa); n != 1 {
		t.Fatal("người làm đặt được nhịp trả")
	}
}

// Acceptance: số âm / 0 bị từ chối; kỳ tuần không kết thúc thứ Bảy bị từ chối; các hình sai khác mang đúng field.
func TestQC14_TienCongTuChoiHinh(t *testing.T) {
	k := dung(t)
	hom := k.homNay(t)
	thu7 := k.thuBayGanNhat(t)
	thu6 := k.chuoi(t, "SELECT to_char($1::date - 1, 'YYYY-MM-DD')", thu7)
	mai := k.chuoi(t, "SELECT to_char($1::date + 1, 'YYYY-MM-DD')", hom)
	ca := []struct {
		ten, method, path string
		body              any
		status            int
		code, field       string
	}{
		{"số 0", "POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": hom, "amount_vnd": 0}, 400, "invalid_request", "amount_vnd"},
		{"số âm", "POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": hom, "amount_vnd": -5000}, 400, "invalid_request", "amount_vnd"},
		{"số lẻ", "POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": hom, "amount_vnd": 1000.5}, 400, "invalid_request", "amount_vnd"},
		{"thiếu số", "POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": hom}, 400, "invalid_request", "amount_vnd"},
		{"ngày sai hình", "POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": "17/12/2026", "amount_vnd": 1000}, 400, "invalid_request", "period_date"},
		{"người sai hình", "POST", "/wage-entries", map[string]any{"worker_person_id": 0, "period_date": hom, "amount_vnd": 1000}, 400, "invalid_request", "worker_person_id"},
		{"tuần không thứ Bảy", "POST", "/wage-entries", map[string]any{"worker_person_id": k.minh, "period_date": thu6, "amount_vnd": 1400000}, 400, "invalid_request", "period_date"},
		{"ngày mai", "POST", "/wage-entries", map[string]any{"worker_person_id": k.lan, "period_date": mai, "amount_vnd": 1000}, 400, "invalid_request", "period_date"},
		{"người là chủ quán", "POST", "/wage-entries", map[string]any{"worker_person_id": k.chu, "period_date": hom, "amount_vnd": 1000}, 400, "invalid_request", "worker_person_id"},
		{"người không có", "POST", "/wage-entries", map[string]any{"worker_person_id": 987654321, "period_date": hom, "amount_vnd": 1000}, 404, "person_not_found", ""},
		{"chưa có nhịp", "POST", "/wage-entries", map[string]any{"worker_person_id": k.hoa, "period_date": hom, "amount_vnd": 1000}, 409, "pay_rhythm_not_set", ""},
		{"nhịp lạ", "PUT", fmt.Sprintf("/pay-rhythms/%d", k.hoa), map[string]any{"pay_rhythm": "theo_tuan"}, 400, "invalid_request", "pay_rhythm"},
		{"thiếu nhịp", "PUT", fmt.Sprintf("/pay-rhythms/%d", k.hoa), map[string]any{}, 400, "invalid_request", "pay_rhythm"},
		{"nhịp cho chủ quán", "PUT", fmt.Sprintf("/pay-rhythms/%d", k.chu), map[string]any{"pay_rhythm": "theo_ngay"}, 400, "invalid_request", "person_id"},
		{"mã người sai", "PUT", "/pay-rhythms/abc", map[string]any{"pay_rhythm": "theo_ngay"}, 400, "invalid_request", "person_id"},
		{"sửa số 0", "PUT", "/wage-entries/1", map[string]any{"amount_vnd": 0, "reason": "sửa"}, 400, "invalid_request", "amount_vnd"},
		{"sửa thiếu lý do", "PUT", "/wage-entries/1", map[string]any{"amount_vnd": 1000, "reason": "  "}, 400, "invalid_request", "reason"},
		{"bỏ lý do quá dài", "POST", "/wage-entries/1/voiding", map[string]any{"reason": strings.Repeat("a", 501)}, 400, "invalid_request", "reason"},
		{"mã dòng sai", "POST", "/wage-entries/0/voiding", map[string]any{"reason": "nhầm"}, 400, "invalid_request", "wage_entry_id"},
		{"sổ thiếu from", "GET", "/wage-book?to=" + hom, nil, 400, "invalid_request", "from"},
		{"sổ to trước from", "GET", "/wage-book?from=" + hom + "&to=" + k.lui(t, 1), nil, 400, "invalid_request", "to"},
		{"sổ quá 62 ngày", "GET", "/wage-book?from=" + k.lui(t, 62) + "&to=" + hom, nil, 400, "invalid_request", "to"},
	}
	for _, c := range ca {
		t.Run(c.ten, func(t *testing.T) {
			tuChoi(t, k.goi(t, c.method, c.path, k.chu, c.body), c.status, c.code, c.field)
		})
	}
	// Hình xét trước quyền: người làm gửi số 0 vẫn nhận invalid_request.
	tuChoi(t, k.goi(t, "POST", "/wage-entries", k.lan, map[string]any{"worker_person_id": k.lan, "period_date": hom, "amount_vnd": 0}),
		400, "invalid_request", "amount_vnd")
	if n := k.so(t, "SELECT count(*) FROM shop.wage_entry WHERE worker_person_id IN ($1, $2, $3)", k.lan, k.minh, k.hoa); n != 0 {
		t.Fatalf("lời bị từ chối vẫn ghi %d dòng", n)
	}
	// Khoảng đúng 62 ngày (from = hôm nay − 61) thì nhận.
	canDat(t, k.goi(t, "GET", "/wage-book?from="+k.lui(t, 61)+"&to="+hom, k.chu, nil), 200)
}

// Loại kỳ theo nhịp lúc ghi; người trả tháng ghi đúng thứ Bảy; một dòng sống mỗi kỳ (I-051).
func TestI051_GhiTheoNhipVaMotDongMoiKy(t *testing.T) {
	k := dung(t)
	hom := k.homNay(t)
	thu7 := k.thuBayGanNhat(t)
	ngay := k.ghi(t, k.lan, hom, 250000)
	tuan := k.ghi(t, k.minh, thu7, 1400000)
	if s := k.chuoi(t, "SELECT period_kind_code FROM shop.wage_entry WHERE id = $1::bigint", ngay); s != "ngay" {
		t.Fatalf("người trả theo ngày ghi loại kỳ %q", s)
	}
	if s := k.chuoi(t, "SELECT period_kind_code FROM shop.wage_entry WHERE id = $1::bigint", tuan); s != "tuan" {
		t.Fatalf("người trả theo tháng ghi loại kỳ %q", s)
	}
	r := k.goi(t, "POST", "/wage-entries", k.chu, map[string]any{"worker_person_id": k.lan, "period_date": hom, "amount_vnd": 300000})
	tuChoi(t, r, 409, "wage_entry_exists", "")
	if n := k.so(t, "SELECT count(*) FROM shop.wage_entry WHERE worker_person_id = $1 AND voided_at IS NULL", k.lan); n != 1 {
		t.Fatalf("hai dòng sống cùng kỳ: %d", n)
	}
}

// Sửa số và bỏ dòng có lý do vào vết; dòng đã bỏ không sửa, không bỏ lại; bỏ rồi ghi lại cùng kỳ được.
func TestI018_TienCongSuaVaBoCoLyDoVaVet(t *testing.T) {
	k := dung(t)
	hom := k.homNay(t)
	dong := k.ghi(t, k.lan, hom, 250000)

	r := k.goi(t, "PUT", "/wage-entries/"+dong, k.chu, map[string]any{"amount_vnd": 260000, "reason": "Ghi nhầm số"})
	canDat(t, r, 200)
	if r.body["amount_vnd"] != float64(260000) {
		t.Fatalf("sửa số trả sai: %s", r.raw)
	}
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'wage_entry' AND target_row = $1::bigint
		AND reason = 'Ghi nhầm số' AND person_id = $2 AND after_image->>'amount_vnd' = '260000'`, dong, k.chu); n != 1 {
		t.Fatalf("sửa số để lại %d vết mang lý do", n)
	}
	// Đặt đúng số đang có: 200, không thêm vết.
	canDat(t, k.goi(t, "PUT", "/wage-entries/"+dong, k.chu, map[string]any{"amount_vnd": 260000, "reason": "Không đổi"}), 200)
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'wage_entry' AND target_row = $1::bigint", dong); n != 1 {
		t.Fatalf("sửa đúng số đang có vẫn ghi vết: %d vết", n)
	}

	r = k.goi(t, "POST", "/wage-entries/"+dong+"/voiding", k.chu, map[string]any{"reason": "Ghi nhầm người"})
	canDat(t, r, 200)
	if r.body["voided_at"] == nil {
		t.Fatalf("bỏ dòng không trả voided_at: %s", r.raw)
	}
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'wage_entry' AND target_row = $1::bigint
		AND reason = 'Ghi nhầm người' AND after_image->>'voided_by_person_id' = $2::text`, dong, fmt.Sprint(k.chu)); n != 1 {
		t.Fatalf("bỏ dòng để lại %d vết mang lý do", n)
	}
	tuChoi(t, k.goi(t, "PUT", "/wage-entries/"+dong, k.chu, map[string]any{"amount_vnd": 1000, "reason": "sửa dòng đã bỏ"}), 404, "wage_entry_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/wage-entries/"+dong+"/voiding", k.chu, map[string]any{"reason": "bỏ lại"}), 404, "wage_entry_not_found", "")
	tuChoi(t, k.goi(t, "PUT", "/wage-entries/987654321", k.chu, map[string]any{"amount_vnd": 1000, "reason": "không có"}), 404, "wage_entry_not_found", "")
	k.ghi(t, k.lan, hom, 255000)
}

// Đặt nhịp: đổi có vết, đặt lại đúng nhịp không vết, bỏ nhịp về null; sổ đọc người kèm nhịp và dòng sống, không tổng.
func TestQC14_TienCongNhipVaSoDocDong(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "PUT", fmt.Sprintf("/pay-rhythms/%d", k.hoa), k.chu, map[string]any{"pay_rhythm": "theo_thang"})
	canDat(t, r, 200)
	if r.body["person_id"] != float64(k.hoa) || r.body["pay_rhythm"] != "theo_thang" || !strings.HasPrefix(fmt.Sprint(r.body["display_name"]), "test-Hoa") {
		t.Fatalf("đặt nhịp trả sai: %s", r.raw)
	}
	vet := func() int64 {
		return k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'person' AND target_row = $1
			AND reason = 'tiencong/dat_nhip_tra'`, k.hoa)
	}
	if n := vet(); n != 1 {
		t.Fatalf("đổi nhịp để lại %d vết với lý do mã cửa", n)
	}
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/pay-rhythms/%d", k.hoa), k.chu, map[string]any{"pay_rhythm": "theo_thang"}), 200)
	if n := vet(); n != 1 {
		t.Fatalf("đặt lại đúng nhịp vẫn ghi vết: %d", n)
	}
	r = k.goi(t, "PUT", fmt.Sprintf("/pay-rhythms/%d", k.hoa), k.chu, map[string]any{"pay_rhythm": nil})
	canDat(t, r, 200)
	if v, co := r.body["pay_rhythm"]; !co || v != nil {
		t.Fatalf("bỏ nhịp không trả pay_rhythm null: %s", r.raw)
	}
	tuChoi(t, k.goi(t, "PUT", "/pay-rhythms/987654321", k.chu, map[string]any{"pay_rhythm": "theo_ngay"}), 404, "person_not_found", "")

	hom := k.homNay(t)
	homQua := k.lui(t, 1)
	qua := k.ghi(t, k.lan, homQua, 250000)
	bo := k.ghi(t, k.lan, hom, 240000)
	canDat(t, k.goi(t, "POST", "/wage-entries/"+bo+"/voiding", k.chu, map[string]any{"reason": "nhầm"}), 200)
	giu := k.ghi(t, k.lan, hom, 250000)
	k.ghi(t, k.lan, k.lui(t, 3), 250000) // ngoài khoảng đọc

	r = k.goi(t, "GET", "/wage-book?from="+homQua+"&to="+hom, k.chu, nil)
	canDat(t, r, 200)
	if r.body["from"] != homQua || r.body["to"] != hom || r.body["read_at"] == nil {
		t.Fatalf("WageBook sai hình: %s", r.raw)
	}
	for _, cam := range []string{"total", "total_vnd", "sum", "salary"} {
		if strings.Contains(r.raw, `"`+cam) {
			t.Fatalf("sổ tiền công trả trường tổng %q: %s", cam, r.raw)
		}
	}
	nguoi, _ := r.body["people"].([]any)
	nhip := map[float64]any{}
	for _, x := range nguoi {
		m, _ := x.(map[string]any)
		id, _ := m["person_id"].(float64)
		if id == float64(k.chu) {
			t.Fatal("sổ tiền công liệt kê chủ quán")
		}
		nhip[id] = m["pay_rhythm"]
	}
	if nhip[float64(k.lan)] != "theo_ngay" || nhip[float64(k.minh)] != "theo_thang" {
		t.Fatalf("sổ đọc sai nhịp: %s", r.raw)
	}
	if v, co := nhip[float64(k.hoa)]; !co || v != nil {
		t.Fatalf("người chưa có nhịp phải có mặt với pay_rhythm null: %s", r.raw)
	}
	dong, _ := r.body["entries"].([]any)
	var ma []string
	for _, x := range dong {
		m, _ := x.(map[string]any)
		if m["worker_person_id"] == float64(k.lan) {
			ma = append(ma, fmt.Sprint(m["period_date"])+"#"+fmt.Sprint(m["wage_entry_id"]))
		}
	}
	if want := []string{homQua + "#" + qua, hom + "#" + giu}; strings.Join(ma, ",") != strings.Join(want, ",") {
		t.Fatalf("sổ trả dòng %v, muốn %v (dòng sống trong khoảng, theo ngày rồi id)", ma, want)
	}
}
