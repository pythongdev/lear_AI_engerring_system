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
	"banhcuon/be/internal/nguyenlieu"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tongket"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func TestI025_NguyenLieuKyHTTPGoiYKhongGhiSo(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	dsn, err := url.Parse(testhelper.AppDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	query := dsn.Query()
	query.Set("pool_max_conns", "1")
	dsn.RawQuery = query.Encode()
	// Bắt lỗi gọi nguyenlieu.Doc khi vẫn giữ giao dịch tổng kết.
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
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ('test-tq05-http-owner',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),
set_config('TimeZone',$1,true),set_config('shop.actor_person_id',$2,true)`, testhelper.ShopTZ(t), strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, `
DO $$
DECLARE priced bigint; unpriced bigint; cat bigint; item bigint;
BEGIN
 INSERT INTO supply_item(name,purchase_unit,target_days)
  VALUES('test-tq05-http có giá','kg',3) RETURNING id INTO priced;
 INSERT INTO supply_item(name,purchase_unit)
  VALUES('test-tq05-http chưa giá','lít') RETURNING id INTO unpriced;
 INSERT INTO supply_item(name) VALUES('test-tq05-http chưa dùng');
 INSERT INTO supply_item(name,deleted_at,deleted_by_person_id)
  VALUES('test-tq05-http ngừng',now(),current_setting('shop.actor_person_id')::bigint);
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES
  (priced,'2195-04-01','purchased',2),
  (priced,'2195-04-09','used',2),(priced,'2195-04-10','used',3),
  (unpriced,'2195-03-31','purchased',2.25),
  (unpriced,'2195-04-09','used',1),(unpriced,'2195-04-10','used',1);
 INSERT INTO expense_category(name,paid_from_till,tracks_supply)
  VALUES('test-tq05-http nguyên liệu',false,true) RETURNING id INTO cat;
 INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id)
  VALUES(cat,'test-tq05-http có giá',true,priced) RETURNING id INTO item;
 -- Hai ngày trả tiền, cùng ngày nhận: (150 + 151) / 2 = 150.5 → 151.
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES
  (cat,item,150,'2195-04-01','2195-04-01'),(cat,item,151,'2195-04-02','2195-04-01');
END $$;`)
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
	moc := time.Date(2195, 4, 10, 9, 0, 0, 0, loc)
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(r, tongket.NewService(pool))
	session := testhelper.Session(t, chu)
	stock, err := nguyenlieu.NewService(pool).Doc(ctx, chu)
	if err != nil {
		t.Fatal(err)
	}
	stockByID := make(map[int64]nguyenlieu.Thu, len(stock))
	for _, item := range stock {
		stockByID[item.ID] = item
	}
	countEntries := func() int64 {
		t.Helper()
		var n int64
		if e := owner.QueryRow(ctx, `SELECT count(*) FROM shop.supply_day_entry`).Scan(&n); e != nil {
			t.Fatal(e)
		}
		return n
	}
	before := countEntries()
	for _, period := range []string{"day", "week", "month"} {
		req := httptest.NewRequest(http.MethodGet, "/owner-period-summary?period="+period, nil).WithContext(ctx)
		req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: session})
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != 200 {
			t.Fatalf("%s: %d %s", period, w.Code, w.Body.String())
		}
		top := tq04Object(t, w.Body.Bytes(), "period", "current", "previous", "unreconciled_dates", "uncounted_dates", "supply", "proposals", "staffing_days", "purchase_total")
		var rawItems []json.RawMessage
		if err = json.Unmarshal(top["supply"], &rawItems); err != nil || rawItems == nil {
			t.Fatalf("supply phải là mảng: %s, %v", top["supply"], err)
		}
		var summary tongket.PeriodSummary
		if err = json.Unmarshal(w.Body.Bytes(), &summary); err != nil {
			t.Fatal(err)
		}
		byName := make(map[string]tongket.NguyenLieuKy)
		for i, item := range summary.Supply {
			tq04Object(t, rawItems[i], "supply_item_id", "name", "purchase_unit", "purchased_in_period", "used_in_period", "balance", "check_reminder", "usage_estimate", "target_days", "target_days_is_default", "suggested_quantity", "unit_price_vnd", "estimated_cost_vnd")
			if i > 0 && summary.Supply[i-1].SupplyItemID >= item.SupplyItemID {
				t.Fatal("supply phải xếp theo id tăng dần")
			}
			source, ok := stockByID[item.SupplyItemID]
			if !ok || source.StoppedAt != nil || item.Balance != source.Balance || item.CheckReminder != source.CheckReminder ||
				!reflect.DeepEqual(item.PurchaseUnit, source.PurchaseUnit) || !reflect.DeepEqual(item.UsageEstimate, source.UsageEstimate) ||
				item.TargetDays != source.TargetDays || item.TargetDaysIsDefault != source.TargetDaysIsDefault {
				t.Fatalf("phải lấy nguyên dữ liệu nguyenlieu theo id: %+v, nguồn %+v", item, source)
			}
			byName[item.Name] = item
		}
		// TQ3-07: tổng bằng đúng phép cộng các dòng supply cùng phản hồi.
		tq04Object(t, top["purchase_total"], "item_count", "total_vnd", "unpriced_count", "uncomputed_count")
		var tong tongket.TongMua
		for _, item := range summary.Supply {
			switch {
			case item.SuggestedQuantity == nil:
				tong.UncomputedCount++
			case *item.SuggestedQuantity != "0":
				tong.ItemCount++
				if item.EstimatedCostVnd == nil {
					tong.UnpricedCount++
				} else {
					tong.TotalVnd += *item.EstimatedCostVnd
				}
			}
		}
		if summary.PurchaseTotal != tong || tong.ItemCount < 2 || tong.UnpricedCount < 1 || tong.UncomputedCount < 1 || tong.TotalVnd < 1133 {
			t.Fatalf("%s: purchase_total %+v, cộng từ supply %+v", period, summary.PurchaseTotal, tong)
		}
		priced := byName["test-tq05-http có giá"]
		if priced.TargetDays != 3 || priced.TargetDaysIsDefault || priced.Balance != "-3" || priced.UnitPriceVnd == nil || *priced.UnitPriceVnd != 151 ||
			priced.SuggestedQuantity == nil || *priced.SuggestedQuantity != "7.5" || priced.EstimatedCostVnd == nil || *priced.EstimatedCostVnd != 1133 {
			t.Fatalf("%s: đặt riêng 3 ngày, có giá, sổ âm và tiền nửa lên: %+v", period, priced)
		}
		unpriced := byName["test-tq05-http chưa giá"]
		if unpriced.TargetDays != 3 || !unpriced.TargetDaysIsDefault || unpriced.UnitPriceVnd != nil || unpriced.EstimatedCostVnd != nil ||
			unpriced.SuggestedQuantity == nil || *unpriced.SuggestedQuantity != "2.8" {
			t.Fatalf("%s: mặc định, chưa giá vẫn có lượng gợi ý: %+v", period, unpriced)
		}
		unused, ok := byName["test-tq05-http chưa dùng"]
		if !ok || unused.SuggestedQuantity != nil || unused.EstimatedCostVnd != nil || !unused.TargetDaysIsDefault {
			t.Fatalf("chưa dùng phải có mặt và chưa gợi ý: %+v", unused)
		}
		if _, ok = byName["test-tq05-http ngừng"]; ok {
			t.Fatal("thứ đã ngừng không vào supply")
		}
		if period == "month" && (priced.PurchasedInPeriod != "2" || priced.UsedInPeriod != "5" || unpriced.PurchasedInPeriod != "0" || unpriced.UsedInPeriod != "2") {
			t.Fatalf("tổng chỉ lấy trong kỳ: %+v, %+v", priced, unpriced)
		}
		if period == "day" && (priced.PurchasedInPeriod != "0" || priced.UsedInPeriod != "3" || unpriced.UsedInPeriod != "1") {
			t.Fatalf("tổng ngày hiện tại: %+v, %+v", priced, unpriced)
		}
		if after := countEntries(); after != before {
			t.Fatalf("GET %s đã sinh dòng sổ: trước %d, sau %d", period, before, after)
		}
	}
}
