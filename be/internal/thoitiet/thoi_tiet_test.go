// Test hai đường thời tiết (QLN-03, ADR-162). Claude viết TRƯỚC khi có package thoitiet. Vế tầng 1 (năm mã, không lặp,
// ghi thêm, một dòng mỗi ngày, sửa có vết) ở db/tests/qln03_weather_day.sql; ở đây là vế tầng 3: ai được ghi, ghi cho
// ngày nào, ghi lại là sửa chứ không thêm, và đọc lại đúng tập ô và ghi thêm.
//
// Hợp đồng Claude chốt trong test này (2026-12-15, trong khung ADR-162):
//   - PUT /weather-days/{sale_date} (thoitiet/ghi, lớp chu_quan): thân codes (mảng mã trong nang · mua · ret · nom ·
//     gio_to, không lặp, có thể rỗng) và note (null hoặc chữ có ký tự khác khoảng trắng, tối đa 200 ký tự). Thứ tự xét:
//     hình (400 invalid_request + field sale_date · codes · note) → quyền (403 owner_only) → luật: sale_date phải là
//     ngày mai theo lịch Việt Nam (khác ⇒ 400 field sale_date) → ghi. Tạo hoặc sửa, cùng trả 200 WeatherDay; ghi lại cùng
//     ngày sửa dòng cũ, có vết, người và lúc ghi là của lần mới nhất. codes trả theo thứ tự cố định năm mã.
//   - GET /weather-days/{sale_date} (lớp chu_quan): { sale_date, weather_day: WeatherDay | null, read_at }.
//   - WeatherDay: sale_date, codes, note, person_id, person_name, recorded_at.
//   - Không phiên ⇒ 401 unauthenticated ở cả hai đường.
package thoitiet_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/thoitiet"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	ctx     context.Context
	srv     *httptest.Server
	owner   *pgx.Conn
	chu, nv int64
	homNay  time.Time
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
	thoitiet.Routes(r, thoitiet.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{ctx: ctx, srv: srv, owner: owner}
	nguoi := func(ten string, chu bool) int64 {
		return k.so(t, "INSERT INTO shop.person (display_name, is_owner) VALUES ($1, $2) RETURNING id", ten+" · "+t.Name(), chu)
	}
	k.chu = nguoi("test-chủ quán", true)
	k.nv = nguoi("test-người làm", false)
	for _, id := range []int64{k.chu, k.nv} {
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

func maCua(r traVe) []any {
	if v, ok := r.body["codes"].([]any); ok {
		return v
	}
	return nil
}

func TestQC14_ThoiTietGhiChoNgayMaiRoiDocLai(t *testing.T) {
	k := dung(t)
	mai := k.ngay(1)
	r := k.goi(t, "PUT", "/weather-days/"+mai, k.chu, map[string]any{"codes": []string{"ret", "mua"}, "note": "Mưa từ sáng"})
	canDat(t, r, 200)
	if !reflect.DeepEqual(maCua(r), []any{"mua", "ret"}) || r.body["note"] != "Mưa từ sáng" || r.body["sale_date"] != mai ||
		r.body["person_id"] != float64(k.chu) || r.body["person_name"] == nil || r.body["recorded_at"] == nil {
		t.Fatalf("ghi lần đầu trả sai: %s", r.raw)
	}
	doc := k.goi(t, "GET", "/weather-days/"+mai, k.chu, nil)
	canDat(t, doc, 200)
	w, _ := doc.body["weather_day"].(map[string]any)
	if doc.body["sale_date"] != mai || doc.body["read_at"] == nil || w == nil ||
		!reflect.DeepEqual(w["codes"], []any{"mua", "ret"}) || w["note"] != "Mưa từ sáng" {
		t.Fatalf("đọc lại sai: %s", doc.raw)
	}
}

func TestI018_ThoiTietGhiLaiCungNgayLaSuaCoVet(t *testing.T) {
	k := dung(t)
	mai := k.ngay(1)
	canDat(t, k.goi(t, "PUT", "/weather-days/"+mai, k.chu, map[string]any{"codes": []string{"nang"}, "note": nil}), 200)
	truoc := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'weather_day'")
	r := k.goi(t, "PUT", "/weather-days/"+mai, k.chu, map[string]any{"codes": []string{"nom", "gio_to"}, "note": nil})
	canDat(t, r, 200)
	if !reflect.DeepEqual(maCua(r), []any{"nom", "gio_to"}) || r.body["note"] != nil {
		t.Fatalf("ghi lại trả sai: %s", r.raw)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.weather_day WHERE sale_date = $1::date", mai); n != 1 {
		t.Fatalf("ghi lại cùng ngày phải giữ một dòng, có %d", n)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'weather_day'"); n != truoc+1 {
		t.Fatalf("ghi lại phải để đúng một vết, có %d mới", n-truoc)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'weather_day' AND reason = 'thoitiet/ghi'"); n == 0 {
		t.Fatal("vết sửa thời tiết không mang lý do mã cửa thoitiet/ghi")
	}
}

func TestQC14_ThoiTietTapRongVaDocNgayChuaGhi(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "PUT", "/weather-days/"+k.ngay(1), k.chu, map[string]any{"codes": []string{}, "note": nil})
	canDat(t, r, 200)
	if v, ok := r.body["codes"].([]any); !ok || len(v) != 0 {
		t.Fatalf("tập rỗng phải trả [], nhận %s", r.raw)
	}
	doc := k.goi(t, "GET", "/weather-days/2190-03-01", k.chu, nil)
	canDat(t, doc, 200)
	if v, ok := doc.body["weather_day"]; !ok || v != nil {
		t.Fatalf("ngày chưa ghi phải trả weather_day null, nhận %s", doc.raw)
	}
}

func TestQC14_ThoiTietTuChoiHinh(t *testing.T) {
	k := dung(t)
	mai := k.ngay(1)
	canDat(t, k.goi(t, "PUT", "/weather-days/"+mai, k.chu, map[string]any{"codes": []string{"nang"}, "note": nil}), 200)
	ca := []struct {
		ten, path string
		body      any
		field     string
	}{
		{"ngày sai hình", "/weather-days/2026-13-01", map[string]any{"codes": []string{}, "note": nil}, "sale_date"},
		{"mã ngoài năm mã", "/weather-days/" + mai, map[string]any{"codes": []string{"mua", "bao"}, "note": nil}, "codes"},
		{"mã lặp", "/weather-days/" + mai, map[string]any{"codes": []string{"mua", "mua"}, "note": nil}, "codes"},
		{"thiếu codes", "/weather-days/" + mai, map[string]any{"note": nil}, "codes"},
		{"ghi thêm toàn khoảng trắng", "/weather-days/" + mai, map[string]any{"codes": []string{}, "note": "   "}, "note"},
		{"ghi thêm quá 200 ký tự", "/weather-days/" + mai, map[string]any{"codes": []string{}, "note": string(bytes.Repeat([]byte("á"), 201))}, "note"},
	}
	for _, c := range ca {
		t.Run(c.ten, func(t *testing.T) {
			// Hình xét trước quyền: người làm gửi sai hình cũng nhận invalid_request.
			tuChoi(t, k.goi(t, "PUT", c.path, k.nv, c.body), 400, "invalid_request", c.field)
		})
	}
	if n := k.so(t, "SELECT count(*) FROM shop.weather_day WHERE sale_date = $1::date AND rainy", mai); n != 0 {
		t.Fatalf("lời từ chối không được ghi, có %d dòng mang mã của thân bị từ chối", n)
	}
}

func TestQC14_ThoiTietChiChuQuanVaChiNgayMai(t *testing.T) {
	k := dung(t)
	than := map[string]any{"codes": []string{"mua"}, "note": nil}
	tuChoi(t, k.goi(t, "PUT", "/weather-days/"+k.ngay(1), k.nv, than), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "GET", "/weather-days/"+k.ngay(1), k.nv, nil), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "PUT", "/weather-days/"+k.ngay(1), 0, than), 401, "unauthenticated", "")
	tuChoi(t, k.goi(t, "GET", "/weather-days/"+k.ngay(1), 0, nil), 401, "unauthenticated", "")
	for _, n := range []int{-1, 0, 2} {
		tuChoi(t, k.goi(t, "PUT", "/weather-days/"+k.ngay(n), k.chu, than), 400, "invalid_request", "sale_date")
	}
}
