package tongket_test

// TKY-01 — GET /owner-periods/overview trên PostgreSQL thật. Dữ liệu nằm ở năm 1996, trước mọi ngày mẫu của gói, nên ngày đầu tiên có số
// là của file này dù ca nào chạy trước.

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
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
	"github.com/jackc/pgx/v5/pgxpool"
)

// mayKy là một server thử cho các cửa đọc theo kỳ, đồng hồ đặt ở homNay, một chủ quán và một người làm.
type mayKy struct {
	t        *testing.T
	ctx      context.Context
	owner    *pgx.Conn
	pool     *pgxpool.Pool
	svc      *tongket.Service
	router   *gin.Engine
	chu, lam int64
	phien    map[int64]string
}

func dungMayKy(t *testing.T, homNay string) *mayKy {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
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
	m := &mayKy{t: t, ctx: ctx, owner: owner, pool: pool, svc: tongket.NewService(pool), router: gin.New()}
	for _, x := range []struct {
		id  *int64
		chu bool
	}{{&m.chu, true}, {&m.lam, false}} {
		if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ($1,$2) RETURNING id`, t.Name(), x.chu).Scan(x.id); err != nil {
			t.Fatal(err)
		}
	}
	m.phien = map[int64]string{m.chu: testhelper.Session(t, m.chu), m.lam: testhelper.Session(t, m.lam)}
	m.router.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(m.router, m.svc)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	moc, err := time.ParseInLocation("2006-01-02 15:04", homNay+" 00:30", loc)
	if err != nil {
		t.Fatal(err)
	}
	cu := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = cu })
	// Mốc UTC lúc nửa đêm ở quán: bắt lỗi lấy ngày của máy thay ngày của quán.
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc.UTC(), nil }
	return m
}

func (m *mayKy) sql(cau string) {
	m.t.Helper()
	if err := pgx.BeginFunc(m.ctx, m.owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(m.ctx, `SELECT set_config('search_path','shop,public',true),set_config('TimeZone',$1,true),set_config('shop.actor_person_id',$2,true),set_config('shop.revision_reason','thử',true)`,
			testhelper.ShopTZ(m.t), strconv.FormatInt(m.chu, 10)); e != nil {
			return e
		}
		_, e := tx.Exec(m.ctx, cau)
		return e
	}); err != nil {
		m.t.Fatal(err)
	}
}

func (m *mayKy) goi(nguoi int64, duong string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodGet, duong, nil).WithContext(m.ctx)
	if nguoi != 0 {
		req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: m.phien[nguoi]})
	}
	w := httptest.NewRecorder()
	m.router.ServeHTTP(w, req)
	return w
}

func (m *mayKy) doc(duong string, out any) {
	m.t.Helper()
	w := m.goi(m.chu, duong)
	if w.Code != 200 {
		m.t.Fatalf("%s: %d %s", duong, w.Code, w.Body.String())
	}
	if err := json.Unmarshal(w.Body.Bytes(), out); err != nil {
		m.t.Fatal(err)
	}
}

// Quán bán từ thứ Hai 15/1/1996 tới thứ Tư 13/3/1996, nghỉ Chủ nhật và ngày 5/3; hoàn tiền ngày 9/3 và Chủ nhật 10/3.
const kyDaiSQL = `
DO $$
DECLARE d date; s bigint; b bigint; o bigint; k int; kenh text; tien bigint;
BEGIN
 FOR d IN SELECT n::date FROM generate_series(date '1996-01-15', date '1996-03-13', interval '1 day') n LOOP
  CONTINUE WHEN extract(isodow FROM d) = 7 OR d = '1996-03-05';
  INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
  INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at)
  VALUES(s,10000 + (d - date '1996-01-01') * 137, 10000 + (d - date '1996-01-01') * 137, d, d + time '08:00') RETURNING id INTO b;
  FOR k IN 1..extract(day FROM d)::int % 4 LOOP
   kenh := (ARRAY['delivery','pickup','phone_preorder'])[k]; tien := 1000 * k + extract(day FROM d)::int;
   INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,delivery_address,customer_needed_at,submission_code,created_at)
   VALUES(kenh,'completed',CASE WHEN kenh='delivery' THEN 'door_delivery' ELSE 'shop_pickup' END,'0900000000','x',d+time '08:00',gen_random_uuid()::text,d+time '07:00') RETURNING id INTO o;
   INSERT INTO bill(sales_order_id,due_vnd,cash_vnd,booked_at,sale_date) VALUES(o,tien,tien,d+time '09:00',d);
  END LOOP;
  IF d = '1996-03-06' THEN
   INSERT INTO refund(bill_id,amount_vnd,method_code,source_method_code,reason,booked_at,sale_date) VALUES
    (b,2500,'cash','cash','thử','1996-03-09T09:00:00+07','1996-03-09'),(b,700,'cash','cash','thử','1996-03-10T09:00:00+07','1996-03-10');
  END IF;
 END LOOP;
 INSERT INTO weather_day(sale_date,rainy) VALUES('1996-03-11',true);
 INSERT INTO weather_day(sale_date) VALUES('1996-03-12');
END $$;`

func TestI014_NhinChungBangTongTungNgayVaBangKyCu(t *testing.T) {
	m := dungMayKy(t, "1996-03-13")
	m.sql(kyDaiSQL)
	doc := func(period, date string) (out tongket.NhinChung) {
		t.Helper()
		m.doc("/owner-periods/overview?period="+period+"&date="+date, &out)
		return out
	}
	// TKY-04 A2: cùng thứ tuần trước của sổ một ngày bằng đúng sổ của hôm ấy; hôm ấy nghỉ thì không có phần trăm.
	for _, x := range []struct {
		ngay, cu string
		co       bool
	}{{"1996-03-11", "1996-03-04", true}, {"1996-03-12", "1996-03-05", false}, {"1996-03-09", "1996-03-02", true}} {
		var nay, truoc tongket.Summary
		m.doc("/sale-days/"+x.ngay+"/summary", &nay)
		m.doc("/sale-days/"+x.cu+"/summary", &truoc)
		tt := nay.LastWeek
		if tt.SaleDate != x.cu || tt.TotalVnd != truoc.Revenue.TotalVnd || tt.OrderCount != truoc.OrderCount || (tt.OrderCount > 0) != x.co || nay.OrderCount == 0 {
			t.Fatalf("%s: tuần trước %+v, sổ hôm ấy %+v", x.ngay, tt, truoc)
		}
		mong := tongket.PhanTramDoi(nay.Revenue.TotalVnd, 1, truoc.Revenue.TotalVnd, 1)
		if (tt.RevenuePercent != nil) != x.co || x.co && *tt.RevenuePercent != *mong {
			t.Fatalf("%s: phần trăm %v, mong %v", x.ngay, tt.RevenuePercent, mong)
		}
	}
	// Mỗi ngày chỉ đọc tổng kết ngày một lần; trước ngày đầu tiên có số thì phải là 0.
	tungNgay := map[string]int64{}
	congNgay := func(ds []tongket.NgayKy) (tien, don, ban int64) {
		t.Helper()
		for _, x := range ds {
			mot, co := tungNgay[x.SaleDate]
			if !co && x.SaleDate >= "1996-01-14" {
				so, err := m.svc.Doc(m.ctx, m.chu, x.SaleDate)
				if err != nil {
					t.Fatal(err)
				}
				mot = so.Revenue.TotalVnd
				tungNgay[x.SaleDate] = mot
			}
			if mot != x.TotalVnd {
				t.Fatalf("%s: %d, tổng kết ngày %d", x.SaleDate, x.TotalVnd, mot)
			}
			tien, don = tien+x.TotalVnd, don+x.OrderCount
			if x.OrderCount > 0 {
				ban++
			}
		}
		return
	}
	for _, k := range []struct {
		period, date, from, to string
		ban, truocBan          int64
		soDuoc                 bool
		nen                    string
	}{
		{"week", "1996-03-13", "1996-03-11", "1996-03-13", 3, 2, true, tongket.SoMoiNgay},
		{"week", "1996-03-01", "1996-02-26", "1996-03-03", 6, 6, true, tongket.SoTong},        // vắt qua hai tháng
		{"week", "1996-01-16", "1996-01-15", "1996-01-21", 6, 0, false, tongket.SoMoiNgay},    // tuần đầu tiên có số
		{"month", "1996-03-02", "1996-03-01", "1996-03-13", 10, 11, true, tongket.SoMoiNgay},  // quán nghỉ 5/3
		{"month", "1996-02-29", "1996-02-01", "1996-02-29", 25, 13, false, tongket.SoMoiNgay}, // tháng 1 máy mới có số từ ngày 15
		{"month", "1996-01-31", "1996-01-01", "1996-01-31", 15, 0, false, tongket.SoMoiNgay},  // tháng đầu tiên
		{"year", "1996-01-01", "1996-01-01", "1996-03-13", 50, 0, false, tongket.SoMoiNgay},   // năm đầu
		{"year", "1995-06-01", "1995-01-01", "1995-12-31", 0, 0, false, tongket.SoTong},       // trước ngày đầu tiên có số
		{"week", "1995-06-01", "1995-05-29", "1995-06-04", 0, 0, false, tongket.SoTong},
	} {
		x := doc(k.period, k.date)
		p := x.Period
		if p.Code != k.period || p.From != k.from || p.To != k.to || p.Today != "1996-03-13" || p.SaleDays != k.ban || p.PreviousSaleDays != k.truocBan ||
			p.PreviousComparable != k.soDuoc || p.FirstSaleDate == nil || *p.FirstSaleDate != "1996-01-15" || x.Change.Basis != k.nen {
			t.Fatalf("%s %s: %+v nền %s", k.period, k.date, p, x.Change.Basis)
		}
		if len(x.Daily) != p.Days || len(x.PreviousDaily) != p.PreviousDays {
			t.Fatalf("%s %s: %d/%d ngày, %d/%d ngày trước", k.period, k.date, len(x.Daily), p.Days, len(x.PreviousDaily), p.PreviousDays)
		}
		for _, v := range []struct {
			so   tongket.SoKyDai
			ngay []tongket.NgayKy
			ban  int64
		}{{x.Current, x.Daily, p.SaleDays}, {x.Previous, x.PreviousDaily, p.PreviousSaleDays}} {
			tien, don, ban := congNgay(v.ngay)
			if v.so.Revenue.TotalVnd != tien || v.so.OrderCount != don || ban != v.ban {
				t.Fatalf("%s %s: kỳ %+v, cộng ngày %d đồng %d đơn %d ngày bán", k.period, k.date, v.so, tien, don, ban)
			}
			var kenh, donKenh int64
			for _, c := range v.so.ByChannel {
				kenh, donKenh = kenh+c.TotalVnd, donKenh+c.OrderCount
			}
			if len(v.so.ByChannel) != 4 || kenh != tien || donKenh != don {
				t.Fatalf("%s %s: kênh cộng %d/%d", k.period, k.date, kenh, donKenh)
			}
			if (v.so.RevenuePerSaleDayVnd == nil) != (ban == 0) || (v.so.RevenuePerOrderVnd == nil) != (don == 0) {
				t.Fatalf("%s %s: trung bình phải null khi và chỉ khi mẫu là 0: %+v", k.period, k.date, v.so)
			}
		}
		if (x.Change.RevenuePercent != nil) != k.soDuoc || len(x.Change.ByChannel) != 4 {
			t.Fatalf("%s %s: đổi %+v", k.period, k.date, x.Change)
		}
	}

	// Lãi bỏ những ngày trước ngày đầu tiên có số; kỳ nằm trọn trước ngày ấy thì chưa có lãi, không phải lãi 0.
	if x := doc("month", "1996-01-31"); x.Profit == nil || x.Profit.From != "1996-01-15" || x.Profit.To != "1996-01-31" || x.PreviousProfit != nil {
		t.Fatalf("lãi tháng đầu: %+v %+v", x.Profit, x.PreviousProfit)
	}
	if x := doc("year", "1995-06-01"); x.Profit != nil || x.Monthly[0].ProfitVnd != nil {
		t.Fatalf("lãi năm chưa có số: %+v", x.Profit)
	}

	// Tuần và tháng này bằng đúng cửa cũ.
	for _, period := range []string{"week", "month"} {
		cu, err := m.svc.DocKy(m.ctx, m.chu, period)
		if err != nil {
			t.Fatal(err)
		}
		moi := doc(period, "1996-03-13")
		if moi.Current.Revenue != cu.Current.Revenue || moi.Previous.Revenue != cu.Previous.Revenue || moi.Current.OrderCount != cu.Current.OrderCount ||
			moi.Period.From != cu.Period.From || moi.Period.To != cu.Period.To || moi.Period.PreviousFrom != cu.Period.PreviousFrom || moi.Period.PreviousTo != cu.Period.PreviousTo || moi.Period.Days != cu.Period.Days {
			t.Fatalf("%s: mới %+v, cũ %+v", period, moi.Period, cu.Period)
		}
	}

	// Kỳ năm có từng tháng; kỳ khác trả mảng rỗng.
	nam := doc("year", "1996-03-13")
	var tien, don int64
	for _, x := range nam.Monthly {
		tien, don = tien+x.TotalVnd, don+x.OrderCount
	}
	if len(nam.Monthly) != 3 || nam.Monthly[2].Month != "1996-03-01" || nam.Monthly[2].To != "1996-03-13" || nam.Monthly[2].SaleDays != 10 || nam.Monthly[1].SaleDays != 25 ||
		tien != nam.Current.Revenue.TotalVnd || don != nam.Current.OrderCount {
		t.Fatalf("từng tháng: %+v", nam.Monthly)
	}
	tuan := doc("week", "1996-03-13")
	if tuan.Monthly == nil || len(tuan.Monthly) != 0 {
		t.Fatalf("kỳ tuần: %+v", tuan.Monthly)
	}
	w := m.goi(m.chu, "/owner-periods/overview?period=week&date=1996-03-13").Body.String()
	for _, muon := range []string{`"order_count":4,"weather_codes":["mua"]`, `"weather_codes":[]`, `"weather_codes":null`, `"monthly":[]`} {
		if !strings.Contains(w, muon) {
			t.Fatalf("thiếu %s: %s", muon, w)
		}
	}
}

// Mọi cửa /owner-periods/… cùng một phép kiểm hình, phiên và vai; bước sau thêm đường của mình vào đây.
func TestQC14_CuaTheoKyHinhTruocQuyen(t *testing.T) {
	m := dungMayKy(t, "1996-03-13")
	for _, cua := range []string{"overview", "dishes", "rhythm", "supplies", "customers", "operations", "fixes", "people", "finance", "accounting"} {
		t.Run(cua, func(t *testing.T) { kiemCuaTheoKy(t, m, "/owner-periods/"+cua, "week") })
	}
	// Một tuần chưa đủ để quyết mở rộng: kỳ tuần bị từ chối như tham số sai, trước cả quyền.
	kiemCuaTheoKy(t, m, "/owner-periods/expansion", "month")
	for _, nguoi := range []int64{0, m.lam, m.chu} {
		if w := m.goi(nguoi, "/owner-periods/expansion?period=week&date=1996-03-13"); w.Code != 400 || !strings.Contains(w.Body.String(), `"field":"period"`) {
			t.Fatalf("mở rộng theo tuần: %d %s", w.Code, w.Body.String())
		}
	}
}

func kiemCuaTheoKy(t *testing.T, m *mayKy, cua, ky string) {
	if w := m.goi(m.chu, cua+"?period=month&date=1990-05-05"); w.Code != 200 || strings.Contains(w.Body.String(), `"items":null`) {
		t.Fatalf("kỳ trống: %d %s", w.Code, w.Body.String())
	}
	for _, c := range []struct{ cau, o string }{{"", "period"}, {"?period=day&date=1996-03-13", "period"}, {"?period=week", "date"},
		{"?period=year&date=1996-02-30", "date"}, {"?period=week&date=1996-3-13", "date"}} {
		for _, nguoi := range []int64{0, m.lam, m.chu} {
			if w := m.goi(nguoi, cua+c.cau); w.Code != 400 || w.Body.String() != `{"code":"invalid_request","field":"`+c.o+`"}`+"\n" {
				t.Fatalf("%q: %d %s", c.cau, w.Code, w.Body.String())
			}
		}
	}
	dung := cua + "?period=" + ky + "&date=1996-03-13"
	if w := m.goi(0, dung); w.Code != 401 || !strings.Contains(w.Body.String(), `"unauthenticated"`) {
		t.Fatalf("không phiên: %d %s", w.Code, w.Body.String())
	}
	if w := m.goi(m.lam, dung); w.Code != 403 || !strings.Contains(w.Body.String(), `"owner_only"`) {
		t.Fatalf("người làm: %d %s", w.Code, w.Body.String())
	}
	// Ngày mai của quán: đồng hồ UTC lúc ấy vẫn là hôm trước.
	if w := m.goi(m.chu, cua+"?period="+ky+"&date=1996-03-14"); w.Code != 400 || !strings.Contains(w.Body.String(), `"field":"date"`) {
		t.Fatalf("ngày sau hôm nay: %d %s", w.Code, w.Body.String())
	}
}

// Từ lần gọi thứ sáu trên một kết nối, Postgres được chọn kế hoạch chung không biết khoảng ngày, và cửa đọc cả năm treo tới hết 5 giây.
func TestQC14_DocNhieuLanVanLapKeHoachTheoKhoangNgay(t *testing.T) {
	m := dungMayKy(t, "1996-03-13")
	for _, cua := range []string{"overview", "dishes", "rhythm", "supplies", "customers", "operations", "fixes", "expansion", "people", "finance", "accounting"} {
		for range 7 {
			if w := m.goi(m.chu, "/owner-periods/"+cua+"?period=month&date=1996-03-13"); w.Code != 200 {
				t.Fatalf("%s: %d %s", cua, w.Code, w.Body.String())
			}
		}
	}
	var rieng, chung int64
	var ten string
	for _, c := range m.pool.AcquireAllIdle(m.ctx) {
		var r, g int64
		var x string
		err := c.QueryRow(m.ctx, `SELECT coalesce(sum(custom_plans),0), coalesce(sum(generic_plans),0), coalesce(string_agg(substr(statement,1,60),'; ') FILTER (WHERE generic_plans > 0),'')
			FROM pg_prepared_statements WHERE statement ~ 'BETWEEN \$1|\$2::text::date' AND parameter_types <> '{}'`).Scan(&r, &g, &x)
		c.Release()
		if err != nil {
			t.Fatal(err)
		}
		rieng, chung, ten = rieng+r, chung+g, ten+x
	}
	if rieng < 7*8 || chung != 0 {
		t.Fatalf("kế hoạch riêng %d, kế hoạch chung %d: %s", rieng, chung, ten)
	}
}
