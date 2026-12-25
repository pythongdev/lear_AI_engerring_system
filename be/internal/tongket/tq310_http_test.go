package tongket_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tongket"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

// TQ3-10: quyền, hình phản hồi và ngày mai theo giờ quán của GET /next-day-prep.
func TestYC16_ChuanBiNgayMaiChiChuQuan(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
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
	var chu, quay int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ('test-tq310 chủ',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name) VALUES ('test-tq310 quầy') RETURNING id`).Scan(&quay); err != nil {
		t.Fatal(err)
	}
	// Test chạy trước trong gói đóng ca trực bằng started_at + 1 giây, tức có thể còn ở tương lai: chờ hết mốc ấy
	// rồi mới mở ca, để hai ca không chồng nhau (counter_duty_one_at_a_time_excl).
	if _, err = owner.Exec(ctx, `SELECT pg_sleep(greatest(0, extract(epoch FROM max(ended_at) - clock_timestamp()))) FROM shop.counter_duty`); err != nil {
		t.Fatal(err)
	}
	if _, err = owner.Exec(ctx, `INSERT INTO shop.counter_duty(person_id,started_at)
		SELECT $1, now() WHERE NOT EXISTS (SELECT 1 FROM shop.counter_duty WHERE ended_at IS NULL)`, quay); err != nil {
		t.Fatal(err)
	}
	cu := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = cu })
	// 2191-12-30 17:30 UTC đã là 2191-12-31 ở quán ⇒ ngày mai là 2192-01-01.
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) {
		return time.Date(2191, 12, 30, 17, 30, 0, 0, time.UTC), nil
	}
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(r, tongket.NewService(pool))
	goi := func(person int64) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, "/next-day-prep", nil).WithContext(ctx)
		if person != 0 {
			req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: testhelper.Session(t, person)})
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}
	if w := goi(0); w.Code != 401 || w.Body.String() != "{\"code\":\"unauthenticated\"}\n" {
		t.Fatalf("không phiên: %d %s", w.Code, w.Body.String())
	}
	if w := goi(quay); w.Code != 403 || w.Body.String() != "{\"code\":\"owner_only\"}\n" {
		t.Fatalf("quầy: %d %s", w.Code, w.Body.String())
	}
	w := goi(chu)
	if w.Code != 200 {
		t.Fatalf("chủ quán: %d %s", w.Code, w.Body.String())
	}
	top := tq04Object(t, w.Body.Bytes(), "sale_date", "sample_dates", "days_counted", "components", "items", "combos", "read_at")
	if string(top["sale_date"]) != `"2192-01-01"` || string(top["sample_dates"]) != `["2191-12-04","2191-12-11","2191-12-18","2191-12-25"]` {
		t.Fatalf("ngày mai qua năm mới theo giờ quán: %s", w.Body.String())
	}
	for _, khoa := range []string{"components", "items", "combos"} {
		var ds []json.RawMessage
		if e := json.Unmarshal(top[khoa], &ds); e != nil || ds == nil {
			t.Fatalf("%s phải là mảng, không null: %s", khoa, top[khoa])
		}
	}
}
