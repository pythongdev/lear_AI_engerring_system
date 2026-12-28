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

func TestQC14_TQ04_PeriodSaiTruocQuyenVaDatabase(t *testing.T) {
	r := gin.New()
	tongket.Routes(r, tongket.NewService(nil))
	for _, query := range []string{"", "?period=", "?period=year", "?period=Day", "?period=tuan", "?period=%20week"} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/owner-period-summary"+query, nil))
		if w.Code != 400 || w.Body.String() != "{\"code\":\"invalid_request\",\"field\":\"period\"}\n" {
			t.Fatalf("period %q: %d %s", query, w.Code, w.Body.String())
		}
	}
}

func tq04Object(t *testing.T, raw json.RawMessage, keys ...string) map[string]json.RawMessage {
	t.Helper()
	var out map[string]json.RawMessage
	if err := json.Unmarshal(raw, &out); err != nil {
		t.Fatal(err)
	}
	if len(out) != len(keys) {
		t.Fatalf("cần đúng các trường %v: %s", keys, raw)
	}
	for _, key := range keys {
		if _, ok := out[key]; !ok {
			t.Fatalf("thiếu %s: %s", key, raw)
		}
	}
	return out
}

func TestQC14_TQ04_PeriodHTTPQuyenHinhVaDoiSoat(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	// Một kết nối cũng đọc được ket sau khi giao dịch tổng kết đã kết thúc.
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
	var chu, worker int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ('test-tq04-owner',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name) VALUES ('test-tq04-worker') RETURNING id`).Scan(&worker); err != nil {
		t.Fatal(err)
	}
	err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),
set_config('TimeZone',$1,true),set_config('shop.actor_person_id',$2,true)`, testhelper.ShopTZ(t), strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, `
DO $$
DECLARE d date; c bigint; f bigint; r bigint; s bigint; amount bigint;
BEGIN
 FOREACH d IN ARRAY ARRAY[date '2191-12-12', date '2191-12-13'] LOOP
  INSERT INTO cash_count(sale_date) VALUES(d) RETURNING id INTO c;
  INSERT INTO cash_count_line(cash_count_id,denomination_vnd,amount_vnd) VALUES(c,1000,0);
  INSERT INTO opening_float(sale_date) VALUES(d) RETURNING id INTO f;
  INSERT INTO opening_float_line(opening_float_id,denomination_vnd,amount_vnd) VALUES(f,1000,0);
  INSERT INTO reconciled_day(sale_date,gap_vnd) VALUES(d,0) RETURNING id INTO r;
  IF d = date '2191-12-13' THEN
   INSERT INTO reconciled_day_reopening(reconciled_day_id,sale_date,reason) VALUES(r,d,'test-tq04-reopened');
  END IF;
 END LOOP;
 -- TKY-18: ngày đóng không đếm két rời danh sách chưa đối soát, đứng riêng.
 INSERT INTO uncounted_day(sale_date,reason,created_at) VALUES('2191-12-14','quên','2191-12-16 09:00+07');
 FOREACH d IN ARRAY ARRAY[date '2191-12-17', date '2191-12-10', date '2191-11-17'] LOOP
  amount := CASE d WHEN date '2191-12-17' THEN 100 WHEN date '2191-12-10' THEN 40 ELSE 20 END;
  INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
  INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at)
  VALUES(s,amount,amount,d,d+time '09:00');
 END LOOP;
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
	// Truyền mốc UTC lúc nửa đêm ở quán: bắt lỗi dùng ngày UTC/máy Go thay ngày quán.
	moc := time.Date(2191, 12, 17, 0, 30, 0, 0, loc).UTC()
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(r, tongket.NewService(pool))
	sessions := map[int64]string{chu: testhelper.Session(t, chu), worker: testhelper.Session(t, worker)}
	call := func(person int64, period string) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(http.MethodGet, "/owner-period-summary?period="+period, nil).WithContext(ctx)
		if person != 0 {
			req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: sessions[person]})
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}
	for _, tc := range []struct {
		person int64
		status int
		code   string
	}{{0, 401, "unauthenticated"}, {worker, 403, "owner_only"}} {
		w := call(tc.person, "week")
		var failure struct{ Code string }
		if err = json.Unmarshal(w.Body.Bytes(), &failure); err != nil {
			t.Fatal(err)
		}
		if w.Code != tc.status || failure.Code != tc.code {
			t.Fatalf("quyền: %d %s", w.Code, w.Body.String())
		}
	}
	// Nhân viên đang đứng quầy vẫn không có quyền đọc số của chủ quán.
	var duty int64
	err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('shop.actor_person_id',$1,true),set_config('shop.revision_reason','test-tq04-duty',true)`, strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		if _, e := tx.Exec(ctx, `UPDATE shop.counter_duty SET ended_at=greatest(now(),started_at+interval '1 second') WHERE ended_at IS NULL`); e != nil {
			return e
		}
		return tx.QueryRow(ctx, `INSERT INTO shop.counter_duty(person_id,started_at) VALUES($1,now()) RETURNING id`, worker).Scan(&duty)
	})
	if err != nil {
		t.Fatal(err)
	}
	defer func() {
		e := pgx.BeginFunc(context.Background(), owner, func(tx pgx.Tx) error {
			if _, e := tx.Exec(context.Background(), `SELECT set_config('shop.actor_person_id',$1,true),set_config('shop.revision_reason','test-tq04-close-duty',true)`, strconv.FormatInt(chu, 10)); e != nil {
				return e
			}
			_, e := tx.Exec(context.Background(), `UPDATE shop.counter_duty SET ended_at=greatest(now(),started_at+interval '1 second') WHERE id=$1`, duty)
			return e
		})
		if e != nil {
			t.Error(e)
		}
	}()
	if w := call(worker, "week"); w.Code != 403 || w.Body.String() != "{\"code\":\"owner_only\"}\n" {
		t.Fatalf("POS: %d %s", w.Code, w.Body.String())
	}
	for _, person := range []int64{0, worker, chu} {
		if w := call(person, "year"); w.Code != 400 || w.Body.String() != "{\"code\":\"invalid_request\",\"field\":\"period\"}\n" {
			t.Fatalf("hình trước quyền: %d %s", w.Code, w.Body.String())
		}
	}
	read := func(period string) tongket.PeriodSummary {
		t.Helper()
		w := call(chu, period)
		if w.Code != 200 {
			t.Fatalf("chủ quán: %d %s", w.Code, w.Body.String())
		}
		top := tq04Object(t, w.Body.Bytes(), "period", "current", "previous", "unreconciled_dates", "uncounted_dates", "supply", "proposals", "staffing_days", "purchase_total")
		tq04Object(t, top["period"], "code", "from", "to", "previous_from", "previous_to", "days")
		for _, key := range []string{"current", "previous"} {
			so := tq04Object(t, top[key], "revenue", "order_count", "by_channel", "sold_components", "best_sellers", "staff", "people", "work_days", "revenue_per_work_day_vnd", "orders_per_person")
			tq04Object(t, so["revenue"], "table_session_vnd", "standalone_vnd", "refunds_vnd", "total_vnd")
			best := tq04Object(t, so["best_sellers"], "items", "combos")
			if string(best["items"]) != "[]" || string(best["combos"]) != "[]" {
				t.Fatalf("món rỗng phải []: %s", so["best_sellers"])
			}
			var groups []json.RawMessage
			if e := json.Unmarshal(so["by_channel"], &groups); e != nil {
				t.Fatal(e)
			}
			codes := []string{"table_session", "delivery", "pickup", "phone_preorder"}
			if len(groups) != len(codes) {
				t.Fatalf("cần bốn nhóm: %s", so["by_channel"])
			}
			for i, group := range groups {
				g := tq04Object(t, group, "group_code", "total_vnd", "order_count")
				if string(g["group_code"]) != strconv.Quote(codes[i]) || (i > 0 && string(g["total_vnd"]) != "0") {
					t.Fatalf("nhóm thứ %d: %s", i, group)
				}
			}
		}
		var out tongket.PeriodSummary
		if e := json.Unmarshal(w.Body.Bytes(), &out); e != nil {
			t.Fatal(e)
		}
		if out.UnreconciledDates == nil {
			t.Fatal("unreconciled_dates không được null")
		}
		return out
	}
	week := read("week")
	wantKy := tongket.KyTongKet{Code: "week", Ky: tongket.Ky{From: "2191-12-12", To: "2191-12-17", PreviousFrom: "2191-12-05", PreviousTo: "2191-12-10", Days: 6}}
	if week.Period != wantKy || week.Current.Revenue.TotalVnd != 100 || week.Previous.Revenue.TotalVnd != 40 || week.Current.OrderCount != 1 || week.Previous.OrderCount != 1 {
		t.Fatalf("kỳ và số: %+v", week)
	}
	wantDates := []string{"2191-12-13", "2191-12-15", "2191-12-16", "2191-12-17"}
	if !reflect.DeepEqual(week.UnreconciledDates, wantDates) {
		t.Fatalf("phải bỏ ngày đã ký, giữ ngày mở lại và chưa ký: %v", week.UnreconciledDates)
	}
	if !reflect.DeepEqual(week.UncountedDates, []string{"2191-12-14"}) {
		t.Fatalf("ngày không đếm: %v", week.UncountedDates)
	}
	day := read("day")
	if day.UncountedDates == nil {
		t.Fatal("uncounted_dates không được null")
	}
	if day.Period.From != "2191-12-17" || day.Period.PreviousFrom != "2191-12-16" || day.Current.Revenue.TotalVnd != 100 || day.Previous.Revenue.TotalVnd != 0 || day.Previous.OrderCount != 0 || !reflect.DeepEqual(day.UnreconciledDates, []string{"2191-12-17"}) {
		t.Fatalf("kỳ ngày: %+v", day)
	}
	month := read("month")
	if month.Period.From != "2191-12-01" || month.Period.To != "2191-12-17" || month.Period.PreviousFrom != "2191-11-01" || month.Period.PreviousTo != "2191-11-17" || month.Period.Days != 17 || month.Current.Revenue.TotalVnd != 140 || month.Previous.Revenue.TotalVnd != 20 {
		t.Fatalf("kỳ tháng: %+v", month)
	}
	moc = time.Date(2191, 12, 12, 0, 30, 0, 0, loc).UTC()
	if out := read("day"); len(out.UnreconciledDates) != 0 {
		t.Fatalf("ngày đã đối soát phải []: %v", out.UnreconciledDates)
	}
}
