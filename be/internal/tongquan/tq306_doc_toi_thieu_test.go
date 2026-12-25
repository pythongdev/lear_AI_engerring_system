// TQ3-06: GET /daily-minimums/{sale_date} — số tối thiểu của đúng một ngày. Claude viết trước code.
package tongquan_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tongquan"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func TestYC16_DocSoToiThieuMotNgay(t *testing.T) {
	ctx := context.Background()
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer owner.Close(ctx)
	nguoi := func(ten string, chu bool) (id int64) {
		t.Helper()
		if e := owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ($1,$2) RETURNING id`, ten, chu).Scan(&id); e != nil {
			t.Fatal(e)
		}
		return id
	}
	chu, quay := nguoi("test-tq306 chủ", true), nguoi("test-tq306 quầy", false)
	// Test chạy trước trong gói đóng ca trực bằng started_at + 1 giây, tức có thể còn ở tương lai: chờ hết mốc ấy
	// rồi mới mở ca, để hai ca không chồng nhau (counter_duty_one_at_a_time_excl).
	if _, err = owner.Exec(ctx, `SELECT pg_sleep(greatest(0, extract(epoch FROM max(ended_at) - clock_timestamp()))) FROM shop.counter_duty`); err != nil {
		t.Fatal(err)
	}
	if _, err = owner.Exec(ctx, `INSERT INTO shop.counter_duty(person_id,started_at)
		SELECT $1, now() WHERE NOT EXISTS (SELECT 1 FROM shop.counter_duty WHERE ended_at IS NULL)`, quay); err != nil {
		t.Fatal(err)
	}
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongquan.Routes(r, tongquan.NewService(pool))
	phien := map[int64]string{chu: testhelper.Session(t, chu), quay: testhelper.Session(t, quay)}
	goi := func(method string, person int64, ngay, body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, "/daily-minimums/"+ngay, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		if person > 0 {
			req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: phien[person]})
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}
	hong := func(w *httptest.ResponseRecorder, status int, code, field string) {
		t.Helper()
		var out struct{ Code, Field string }
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		if w.Code != status || out.Code != code || out.Field != field {
			t.Fatalf("muốn %d %s %q, nhận %d %s", status, code, field, w.Code, w.Body.String())
		}
	}
	// Hình trước quyền: người ngoài hỏi ngày sai cũng nhận invalid_request.
	for _, ngay := range []string{"2091-02-30", "2091-2-3", "ngay-mai", "0000-01-01"} {
		hong(goi("GET", 0, ngay, ""), 400, "invalid_request", "sale_date")
		hong(goi("GET", chu, ngay, ""), 400, "invalid_request", "sale_date")
	}
	hong(goi("GET", 0, "2091-03-02", ""), 401, "unauthenticated", "")
	hong(goi("GET", quay, "2091-03-02", ""), 403, "owner_only", "")

	type so struct {
		SaleDate     string         `json:"sale_date"`
		DailyMinimum map[string]any `json:"daily_minimum"`
		ReadAt       time.Time      `json:"read_at"`
	}
	doc := func(ngay string) so {
		t.Helper()
		w := goi("GET", chu, ngay, "")
		var out so
		if e := json.Unmarshal(w.Body.Bytes(), &out); e != nil || w.Code != 200 {
			t.Fatalf("đọc %s: %d %s", ngay, w.Code, w.Body.String())
		}
		if !strings.Contains(w.Body.String(), `"daily_minimum":`) || out.SaleDate != ngay || out.ReadAt.IsZero() {
			t.Fatalf("hình phản hồi: %s", w.Body.String())
		}
		return out
	}
	if got := doc("2091-03-02"); got.DailyMinimum != nil {
		t.Fatalf("ngày chưa đặt phải null: %+v", got)
	}
	for _, body := range []string{`{"minimum_banh":100,"minimum_workers":2}`, `{"minimum_banh":130,"minimum_workers":4}`} {
		if w := goi("PUT", chu, "2091-03-01", body); w.Code != 200 {
			t.Fatalf("ghi: %d %s", w.Code, w.Body.String())
		}
	}
	vet := func() (n int64) {
		if e := owner.QueryRow(ctx, `SELECT count(*) FROM shop.record_revision`).Scan(&n); e != nil {
			t.Fatal(e)
		}
		return n
	}
	truoc := vet()
	got := doc("2091-03-01")
	if got.DailyMinimum["minimum_banh"] != 130.0 || got.DailyMinimum["minimum_workers"] != 4.0 ||
		got.DailyMinimum["sale_date"] != "2091-03-01" || got.DailyMinimum["person_id"] != float64(chu) {
		t.Fatalf("đọc lại số vừa đặt: %+v", got)
	}
	// ADR-118 điểm 1: ngày sau không kế thừa ngày trước.
	if ke := doc("2091-03-02"); ke.DailyMinimum != nil {
		t.Fatalf("lấy số ngày trước: %+v", ke)
	}
	if sau := vet(); sau != truoc {
		t.Fatalf("đọc sinh vết: %d → %d", truoc, sau)
	}
}
