package tongquan_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tongquan"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

// TQ3-11: quyền, hình đủ khoá, chỉ N1 mang tên, N3 từ mùng 1 tới hôm qua; pool một kết nối vẫn đọc được.
func TestYC16_DeXuatNgayHTTPChiN1MangTen(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	dsn, err := url.Parse(testhelper.AppDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	q := dsn.Query()
	q.Set("pool_max_conns", "1")
	dsn.RawQuery = q.Encode()
	pool, err := postgres.Open(ctx, dsn.String(), testhelper.ShopTZ(t))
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
	chu, nghi, khac := nguoi("tq311 chủ quán", true), nguoi("tq311 người nghỉ", false), nguoi("tq311 người khác", false)
	err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),set_config('shop.actor_person_id',$1,true),set_config('shop.revision_reason','test-tq311',true)`, strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		if _, e := tx.Exec(ctx, `INSERT INTO leave_notice(person_id,leave_date,submission_code) VALUES($1,'2194-03-05','tq311-http')`, nghi); e != nil {
			return e
		}
		if _, e := tx.Exec(ctx, `INSERT INTO daily_minimum(sale_date,minimum_banh,minimum_workers) VALUES('2194-03-04',100,3)`); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, `INSERT INTO workers_present_declaration(sale_date,worker_count,person_id) VALUES('2194-03-04',2,$1)`, khac)
		return e
	})
	if err != nil {
		t.Fatal(err)
	}
	cu := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = cu })
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongquan.Routes(r, tongquan.NewService(pool))
	goi := func(person int64, gioUTC int) *httptest.ResponseRecorder {
		ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) {
			return time.Date(2194, 3, 4, gioUTC, 0, 0, 0, time.UTC), nil
		}
		req := httptest.NewRequest(http.MethodGet, "/owner-day-proposals", nil).WithContext(ctx)
		if person != 0 {
			req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: testhelper.Session(t, person)})
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}
	if w := goi(0, 1); w.Code != 401 || !strings.Contains(w.Body.String(), `"unauthenticated"`) {
		t.Fatalf("không phiên: %d %s", w.Code, w.Body.String())
	}
	if w := goi(khac, 1); w.Code != 403 || !strings.Contains(w.Body.String(), `"owner_only"`) {
		t.Fatalf("người làm: %d %s", w.Code, w.Body.String())
	}
	doc := func(gioUTC int, muon ...string) string {
		t.Helper()
		w := goi(chu, gioUTC)
		var out struct {
			SaleDate  string `json:"sale_date"`
			Proposals []struct {
				RuleCode string                     `json:"rule_code"`
				Params   map[string]json.RawMessage `json:"params"`
			}
		}
		if e := json.Unmarshal(w.Body.Bytes(), &out); e != nil || w.Code != 200 || out.SaleDate != "2194-03-04" {
			t.Fatalf("%d %s %v", w.Code, w.Body.String(), e)
		}
		var ma []string
		for _, p := range out.Proposals {
			ma = append(ma, p.RuleCode)
			if len(p.Params) != 8 {
				t.Errorf("%s phải đủ tám khoá: %v", p.RuleCode, p.Params)
			}
			if p.RuleCode == "N3" && string(p.Params["dates"]) != `["2194-03-01","2194-03-02","2194-03-03"]` {
				t.Errorf("N3 từ mùng 1 tới hôm qua: %s", p.Params["dates"])
			}
		}
		if strings.Join(ma, " ") != strings.Join(muon, " ") {
			t.Fatalf("luật %v, cần %v: %s", ma, muon, w.Body.String())
		}
		return w.Body.String()
	}
	for _, body := range []string{doc(1, "N2", "N1"), doc(4, "N2", "N1", "N3")} { // 08:00 rồi 11:00 giờ quán
		if !strings.Contains(body, "tq311 người nghỉ") || strings.Contains(body, "tq311 người khác") || strings.Contains(body, "tq311 chủ quán") ||
			strings.Contains(body, `"person_id":`+strconv.FormatInt(khac, 10)+",") {
			t.Fatalf("chỉ tên người báo nghỉ được có mặt: %s", body)
		}
	}
}
