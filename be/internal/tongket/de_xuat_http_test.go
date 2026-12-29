package tongket_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"reflect"
	"strconv"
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

func TestQC14_DeXuatHTTPHinhVaKhongGhiSoNguoiLam(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	dsn, err := url.Parse(testhelper.AppDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	query := dsn.Query()
	query.Set("pool_max_conns", "1")
	dsn.RawQuery = query.Encode()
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
	var chu int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ('test-tq08-http-owner',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),
set_config('TimeZone',$1,true),set_config('shop.actor_person_id',$2,true)`, testhelper.ShopTZ(t), strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, `
INSERT INTO table_session(status) VALUES('closed');
INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) SELECT max(id),1000,1000,'2194-06-02','2194-06-02 08:00+07' FROM table_session;
INSERT INTO daily_minimum(sale_date,minimum_banh,minimum_workers) VALUES
 ('2194-06-01',100,3),('2194-06-02',100,3),('2194-06-03',100,2);
INSERT INTO workers_present_declaration(sale_date,worker_count,created_at) VALUES
 ('2194-06-01',4,'2194-06-01 08:00+07'),
 ('2194-06-01',2,'2194-06-01 10:00+07'),
 ('2194-06-01',5,'2194-06-01 09:00+07'),
 ('2194-06-02',2,'2194-06-02 10:00+07'),
 ('2194-06-02',5,'2194-06-02 09:00+07'),
 ('2194-06-04',5,'2194-06-04 08:00+07');`)
		return e
	})
	if err != nil {
		t.Fatal(err)
	}
	oldClock := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = oldClock })
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	moc := time.Date(2194, 6, 4, 9, 0, 0, 0, loc)
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(r, tongket.NewService(pool))
	session := testhelper.Session(t, chu)
	countRows := func() [2]int64 {
		t.Helper()
		var counts [2]int64
		if e := owner.QueryRow(ctx, `SELECT
 (SELECT count(*) FROM shop.daily_minimum),
 (SELECT count(*) FROM shop.workers_present_declaration)`).Scan(&counts[0], &counts[1]); e != nil {
			t.Fatal(e)
		}
		return counts
	}
	before := countRows()
	for _, period := range []string{"month", "day", "month"} {
		req := httptest.NewRequest(http.MethodGet, "/owner-period-summary?period="+period, nil).WithContext(ctx)
		req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: session})
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != 200 {
			t.Fatalf("%s: %d %s", period, w.Code, w.Body.String())
		}
		top := tq04Object(t, w.Body.Bytes(), "period", "current", "previous", "unreconciled_dates", "uncounted_dates", "supply", "proposals", "staffing_days", "purchase_total")
		var proposals []json.RawMessage
		if err = json.Unmarshal(top["proposals"], &proposals); err != nil || proposals == nil {
			t.Fatalf("proposals phải là mảng: %s, %v", top["proposals"], err)
		}
		byRule := make(map[string]tongket.DeXuat)
		previousCode := ""
		for _, raw := range proposals {
			p := tq04Object(t, raw, "rule_code", "params")
			params := tq04Object(t, p["params"], "group_codes", "supply_item_ids", "dates")
			for _, key := range []string{"group_codes", "supply_item_ids", "dates"} {
				var values []json.RawMessage
				if e := json.Unmarshal(params[key], &values); e != nil || values == nil {
					t.Fatalf("%s phải là mảng: %s, %v", key, params[key], e)
				}
			}
			var proposal tongket.DeXuat
			if err = json.Unmarshal(raw, &proposal); err != nil {
				t.Fatal(err)
			}
			if proposal.RuleCode < "R1" || proposal.RuleCode > "R6" || proposal.RuleCode <= previousCode {
				t.Fatalf("mỗi luật một mục, theo thứ tự R1 đến R6: %s", top["proposals"])
			}
			previousCode = proposal.RuleCode
			byRule[proposal.RuleCode] = proposal
		}
		wantDates := map[string][]string{"R5": {"2194-06-04"}}
		if period == "month" {
			// Hoá đơn đầu tiên là ngày 2: ngày 1 đủ cớ cho R4 và R6 mà không được nhắc (TKY-17).
			wantDates["R4"] = []string{"2194-06-02"}
			wantDates["R6"] = []string{"2194-06-02", "2194-06-03"}
			var ngay []struct {
				SaleDate string `json:"sale_date"`
			}
			if e := json.Unmarshal(top["staffing_days"], &ngay); e != nil || len(ngay) == 0 || ngay[0].SaleDate != "2194-06-02" {
				t.Fatalf("staffing_days phải bắt đầu ở ngày bán đầu: %s, %v", top["staffing_days"], e)
			}
		} else if _, ok := byRule["R6"]; ok {
			t.Fatalf("hôm nay chưa đối soát không bật R6: %s", top["proposals"])
		}
		for code, dates := range wantDates {
			got, ok := byRule[code]
			if !ok || !reflect.DeepEqual(got.Params.Dates, dates) || len(got.Params.GroupCodes) != 0 || len(got.Params.SupplyItemIDs) != 0 {
				t.Fatalf("%s: cần %s với ngày %v và hai mảng rỗng, có %+v", period, code, dates, got)
			}
		}
		if after := countRows(); after != before {
			t.Fatalf("GET %s đã sinh dòng: trước %v, sau %v", period, before, after)
		}
	}
}
