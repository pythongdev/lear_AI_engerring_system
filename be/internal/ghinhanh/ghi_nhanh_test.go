// Test ghi nhanh của chủ quán và cửa đọc cuối buổi (QLN-05, ADR-164). Claude viết TRƯỚC khi có package ghinhanh. Vế tầng 1
// (hình chữ, ngày bán khớp mốc ghi, cặp xong, cặp ẩn, vai ghi không sửa chữ, không xoá) ở db/tests/qln05_quick_note.sql; ở
// đây là vế tầng 3.
//
// Hợp đồng Claude chốt trong test này (2026-12-16, trong khung ADR-164), cả năm đường lớp chu_quan:
//   - POST /quick-notes { body } ⇒ 201 QuickNote (ghinhanh/them). Ngày bán và người do database và phiên quyết.
//   - PUT /quick-notes/{quick_note_id}/done { done: boolean } ⇒ 200 QuickNote (ghinhanh/danh_dau). Đặt đúng trạng thái đang
//     có ⇒ 200, không ghi, không vết.
//   - POST /quick-notes/{quick_note_id}/hiding (không thân) ⇒ 200 QuickNote (ghinhanh/an).
//   - GET /quick-notes?sale_date= ⇒ 200 QuickNotes: mọi ghi chú chưa ẩn của ngày, theo thứ tự ghi.
//   - GET /quick-notes/end-of-day?sale_date= ⇒ 200 QuickNotes: ghi chú chưa xong, chưa ẩn của ngày được hỏi.
//     sale_date vắng ⇒ hôm nay theo lịch Việt Nam.
//   - QuickNote: quick_note_id, sale_date, body, created_by_person_id, created_at, done_at|null, done_by_person_id|null.
//     QuickNotes: sale_date, notes, read_at.
//   - Thứ tự xét: hình (400 invalid_request + field body · done · quick_note_id · sale_date) → quyền (403 owner_only, 401
//     unauthenticated) → ghi chú chưa ẩn (404 quick_note_not_found ở đánh dấu và ẩn) → ghi.
package ghinhanh_test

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

	"banhcuon/be/internal/ghinhanh"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	kho   string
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
	u := fmt.Sprintf("qln05-%d-%d", id, dem)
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
	kho := t.TempDir()
	ghinhanh.Routes(r, ghinhanh.NewService(pool).WithFileDir(kho))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{kho: kho, ctx: ctx, srv: srv, owner: owner}
	k.chu = k.nguoi(t, "test-chủ quán", true)
	k.nv = k.nguoi(t, "test-người làm", false)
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

func (k khung) homNay(t *testing.T) string {
	return k.chuoi(t, "SELECT to_char((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD')")
}

func (k khung) them(t *testing.T, body string) string {
	t.Helper()
	r := k.goi(t, "POST", "/quick-notes", k.chu, map[string]any{"body": body})
	canDat(t, r, 201)
	id, ok := r.body["quick_note_id"].(float64)
	if !ok || r.body["body"] != body || r.body["created_by_person_id"] != float64(k.chu) || r.body["created_at"] == nil ||
		r.body["sale_date"] != k.homNay(t) || r.body["done_at"] != nil || r.body["done_by_person_id"] != nil {
		t.Fatalf("thêm ghi chú trả sai: %s", r.raw)
	}
	return fmt.Sprintf("%d", int64(id))
}

// ma trả mã các ghi chú trong một QuickNotes, theo thứ tự trả về.
func ma(t *testing.T, r traVe) []string {
	t.Helper()
	list, ok := r.body["notes"].([]any)
	if !ok || r.body["read_at"] == nil || r.body["sale_date"] == nil {
		t.Fatalf("QuickNotes sai hình: %s", r.raw)
	}
	var out []string
	for _, x := range list {
		m, _ := x.(map[string]any)
		out = append(out, fmt.Sprint(m["quick_note_id"]))
	}
	return out
}

func co(ds []string, id string) bool {
	return strings.Contains(","+strings.Join(ds, ",")+",", ","+id+",")
}

// Acceptance 1: người không phải chủ quán không đọc, không ghi.
func TestQC14_GhiNhanhNguoiKhongPhaiChuQuanKhongDocKhongGhi(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Nhắc mua thêm hành phi")
	ca := []struct {
		method, path string
		body         any
	}{
		{"GET", "/quick-notes", nil},
		{"GET", "/quick-notes/end-of-day", nil},
		{"POST", "/quick-notes", map[string]any{"body": "Ghi của người làm"}},
		{"PUT", "/quick-notes/" + ghi + "/done", map[string]any{"done": true}},
		{"POST", "/quick-notes/" + ghi + "/hiding", nil},
	}
	for _, c := range ca {
		t.Run(c.method+" "+c.path, func(t *testing.T) {
			tuChoi(t, k.goi(t, c.method, c.path, k.nv, c.body), 403, "owner_only", "")
			tuChoi(t, k.goi(t, c.method, c.path, 0, c.body), 401, "unauthenticated", "")
		})
	}
	if n := k.so(t, "SELECT count(*) FROM shop.quick_note WHERE body = 'Ghi của người làm'"); n != 0 {
		t.Fatalf("người làm ghi được %d ghi chú", n)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.quick_note WHERE id = $1::bigint AND done_at IS NULL AND hidden_at IS NULL", ghi); n != 1 {
		t.Fatal("người làm đổi được trạng thái ghi chú của chủ quán")
	}
}

// Acceptance 2: ghi chú chưa xong của hôm nay hiện ở cửa đọc cuối buổi (kể cả khi bỏ đánh dấu xong); ghi chú của ngày
// khác và ghi chú đã ẩn thì không.
func TestQC14_GhiNhanhCuoiBuoiTraGhiChuChuaXongHomNay(t *testing.T) {
	k := dung(t)
	mo := k.them(t, "Gọi thợ sửa bếp ga")
	sau := k.them(t, "Đặt thêm 5 kg bột gạo")
	an := k.them(t, "Ghi nhầm")
	canDat(t, k.goi(t, "POST", "/quick-notes/"+an+"/hiding", k.chu, nil), 200)
	homQua := fmt.Sprint(k.so(t, `INSERT INTO shop.quick_note (body, created_by_person_id, created_at, sale_date)
		VALUES ('Việc của hôm qua', $1, now() - interval '1 day', ((now() - interval '1 day') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)
		RETURNING id`, k.chu))

	for _, path := range []string{"/quick-notes/end-of-day", "/quick-notes/end-of-day?sale_date=" + k.homNay(t)} {
		r := k.goi(t, "GET", path, k.chu, nil)
		canDat(t, r, 200)
		ds := ma(t, r)
		if r.body["sale_date"] != k.homNay(t) || !co(ds, mo) || !co(ds, sau) || co(ds, an) || co(ds, homQua) {
			t.Fatalf("cuối buổi hôm nay phải có hai ghi chú chưa xong, không có ghi chú ẩn hay của hôm qua: %s", r.raw)
		}
		for i := 1; i < len(ds); i++ {
			var a, b int64
			fmt.Sscan(ds[i-1], &a)
			fmt.Sscan(ds[i], &b)
			if a > b {
				t.Fatalf("ghi chú phải theo thứ tự ghi: %s", r.raw)
			}
		}
	}
	// Đánh dấu rồi bỏ đánh dấu: ghi chú quay lại cuối buổi.
	canDat(t, k.goi(t, "PUT", "/quick-notes/"+sau+"/done", k.chu, map[string]any{"done": true}), 200)
	bo := k.goi(t, "PUT", "/quick-notes/"+sau+"/done", k.chu, map[string]any{"done": false})
	canDat(t, bo, 200)
	if bo.body["done_at"] != nil || bo.body["done_by_person_id"] != nil {
		t.Fatalf("bỏ đánh dấu phải xoá lúc xong và người đánh dấu: %s", bo.raw)
	}
	if ds := ma(t, k.goi(t, "GET", "/quick-notes/end-of-day", k.chu, nil)); !co(ds, sau) {
		t.Fatal("ghi chú bỏ đánh dấu xong phải hiện lại ở cuối buổi")
	}
	// Hỏi ngày hôm qua thì thấy ghi chú của hôm qua.
	homQuaNgay := k.chuoi(t, "SELECT to_char(((now() - interval '1 day') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD')")
	r := k.goi(t, "GET", "/quick-notes/end-of-day?sale_date="+homQuaNgay, k.chu, nil)
	canDat(t, r, 200)
	if ds := ma(t, r); !co(ds, homQua) || co(ds, mo) || r.body["sale_date"] != homQuaNgay {
		t.Fatalf("cuối buổi của hôm qua phải trả ghi chú của hôm qua, không trả ghi chú hôm nay: %s", r.raw)
	}
}

// Acceptance 3: ghi chú đã xong không hiện ở cửa đọc cuối buổi, nhưng vẫn hiện ở danh sách ghi nhanh của ngày.
func TestQC14_GhiNhanhCuoiBuoiBoGhiChuDaXong(t *testing.T) {
	k := dung(t)
	xong := k.them(t, "Trả tiền gas")
	mo := k.them(t, "Hỏi giá thịt nạc vai")
	r := k.goi(t, "PUT", "/quick-notes/"+xong+"/done", k.chu, map[string]any{"done": true})
	canDat(t, r, 200)
	if r.body["done_at"] == nil || r.body["done_by_person_id"] != float64(k.chu) {
		t.Fatalf("đánh dấu xong phải ghi lúc xong và người đánh dấu: %s", r.raw)
	}
	cuoi := ma(t, k.goi(t, "GET", "/quick-notes/end-of-day", k.chu, nil))
	if co(cuoi, xong) || !co(cuoi, mo) {
		t.Fatalf("cuối buổi không được có ghi chú đã xong và phải có ghi chú chưa xong: %v", cuoi)
	}
	ds := k.goi(t, "GET", "/quick-notes", k.chu, nil)
	canDat(t, ds, 200)
	if l := ma(t, ds); !co(l, xong) || !co(l, mo) || ds.body["sale_date"] != k.homNay(t) {
		t.Fatalf("danh sách ghi nhanh của ngày phải có cả ghi chú xong và chưa xong: %s", ds.raw)
	}
}

func TestI018_GhiNhanhDanhDauBoDanhDauVaAnLaSuaCoVet(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Nhớ mua chanh")
	vet := func(ly string) int64 {
		return k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'quick_note' AND target_row = $1::bigint AND reason = $2", ghi, ly)
	}
	canDat(t, k.goi(t, "PUT", "/quick-notes/"+ghi+"/done", k.chu, map[string]any{"done": true}), 200)
	// Đánh dấu lại khi đã xong: không đổi, không vết.
	lai := k.goi(t, "PUT", "/quick-notes/"+ghi+"/done", k.chu, map[string]any{"done": true})
	canDat(t, lai, 200)
	if lai.body["done_at"] == nil {
		t.Fatalf("đánh dấu lại phải trả ghi chú vẫn xong: %s", lai.raw)
	}
	if n := vet("ghinhanh/danh_dau"); n != 1 {
		t.Fatalf("đánh dấu xong (hai lần) phải để đúng một vết lý do ghinhanh/danh_dau, có %d", n)
	}
	canDat(t, k.goi(t, "PUT", "/quick-notes/"+ghi+"/done", k.chu, map[string]any{"done": false}), 200)
	if n := vet("ghinhanh/danh_dau"); n != 2 {
		t.Fatalf("bỏ đánh dấu phải thêm một vết ghinhanh/danh_dau, có %d", n)
	}
	canDat(t, k.goi(t, "POST", "/quick-notes/"+ghi+"/hiding", k.chu, nil), 200)
	if n := vet("ghinhanh/an"); n != 1 {
		t.Fatalf("ẩn ghi chú phải để đúng một vết lý do ghinhanh/an, có %d", n)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.quick_note WHERE id = $1::bigint AND hidden_by_person_id = $2", ghi, k.chu); n != 1 {
		t.Fatal("ghi chú đã ẩn phải ghi người ẩn là chủ quán")
	}
}

func TestQC14_GhiNhanhGhiChuAnKhongDanhDauKhongHien(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Lau tủ kính")
	canDat(t, k.goi(t, "POST", "/quick-notes/"+ghi+"/hiding", k.chu, nil), 200)
	tuChoi(t, k.goi(t, "PUT", "/quick-notes/"+ghi+"/done", k.chu, map[string]any{"done": true}), 404, "quick_note_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/quick-notes/"+ghi+"/hiding", k.chu, nil), 404, "quick_note_not_found", "")
	tuChoi(t, k.goi(t, "PUT", "/quick-notes/999999999/done", k.chu, map[string]any{"done": false}), 404, "quick_note_not_found", "")
	if ds := ma(t, k.goi(t, "GET", "/quick-notes", k.chu, nil)); co(ds, ghi) {
		t.Fatalf("danh sách không được có ghi chú đã ẩn: %v", ds)
	}
}

func TestQC14_GhiNhanhTuChoiHinh(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Nhắc đổ rác")
	dai := strings.Repeat("á", 501)
	ca := []struct {
		ten, method, path string
		body              any
		field             string
	}{
		{"thêm chữ rỗng", "POST", "/quick-notes", map[string]any{"body": ""}, "body"},
		{"thêm toàn khoảng trắng", "POST", "/quick-notes", map[string]any{"body": "   "}, "body"},
		{"thêm quá 500 ký tự", "POST", "/quick-notes", map[string]any{"body": dai}, "body"},
		{"thêm thiếu chữ", "POST", "/quick-notes", map[string]any{}, "body"},
		{"đánh dấu thiếu done", "PUT", "/quick-notes/" + ghi + "/done", map[string]any{}, "done"},
		{"mã sai hình", "PUT", "/quick-notes/abc/done", map[string]any{"done": true}, "quick_note_id"},
		{"mã không dương", "POST", "/quick-notes/0/hiding", nil, "quick_note_id"},
		{"ngày sai hình", "GET", "/quick-notes?sale_date=2026-13-01", nil, "sale_date"},
		{"ngày cuối buổi sai hình", "GET", "/quick-notes/end-of-day?sale_date=hom-nay", nil, "sale_date"},
	}
	for _, c := range ca {
		t.Run(c.ten, func(t *testing.T) {
			// Hình xét trước quyền: người làm gửi sai hình cũng nhận invalid_request.
			tuChoi(t, k.goi(t, c.method, c.path, k.nv, c.body), 400, "invalid_request", c.field)
		})
	}
}
