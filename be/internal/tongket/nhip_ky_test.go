package tongket

// TKY-06 — thời tiết so với ngày cùng thứ, trung bình theo thứ và lưới thứ × nửa giờ.

import (
	"context"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

func ngayThu(thu int, tien, giao int64, troi ...string) ngayNhip {
	return ngayNhip{NgayKy: NgayKy{TotalVnd: tien, OrderCount: 1, WeatherCodes: troi}, thu: thu, giao: giao}
}
func so(p *int64) int64 {
	if p == nil {
		return 999
	}
	return *p
}

func TestI014_ThoiTietSoNgayCungThu(t *testing.T) {
	// Mưa toàn rơi vào thứ Hai, mà thứ Hai vốn vắng: mưa không làm gì cả.
	ds := []ngayNhip{}
	for range 4 {
		ds = append(ds, ngayThu(0, 100, 1, "mua"), ngayThu(5, 300, 6, "nang"))
	}
	out := tinhNhip(ds)
	if len(out.Weather) != 2 || out.Weather[1].Code != "mua" || out.Weather[1].Days != 4 || so(out.Weather[1].RevenuePercent) != 0 || so(out.Weather[1].DeliveryPercent) != 0 || so(out.Weather[1].RevenuePerDayVnd) != 100 {
		t.Fatalf("mưa toàn thứ Hai: %+v", out.Weather)
	}
	// Ba ngày mưa trong sáu ngày thứ Hai: 80 so trung bình 90 là −11%; giao 3 so 2 là +50%. Hai ngày rét thì chưa nói được gì.
	ds = []ngayNhip{ngayThu(0, 80, 3, "mua"), ngayThu(0, 80, 3, "mua", "ret"), ngayThu(0, 80, 3, "mua", "ret"), ngayThu(0, 100, 1, "nang"), ngayThu(0, 100, 1), ngayThu(0, 100, 1)}
	ds[5].WeatherCodes = []string{}
	out = tinhNhip(ds)
	mua, ret := out.Weather[1], out.Weather[2]
	if so(mua.RevenuePercent) != -11 || so(mua.DeliveryPercent) != 50 || mua.Days != 3 {
		t.Fatalf("mưa: %+v %d %d", mua, so(mua.RevenuePercent), so(mua.DeliveryPercent))
	}
	if ret.Code != "ret" || ret.Days != 2 || ret.RevenuePerDayVnd != nil || ret.RevenuePercent != nil || ret.DeliveryPercent != nil {
		t.Fatalf("hai ngày rét phải là null: %+v", ret)
	}
	// Chưa ghi khác với đã ghi mà không tick ô nào.
	if out.Sample.DaysWithoutWeather != 1 || out.Sample.SaleDays != 6 || out.Sample.MinWeatherDays != 3 {
		t.Fatalf("nền: %+v", out.Sample)
	}
	// Không đơn giao nào ở thứ ấy thì không có phần trăm để so.
	if x := tinhNhip([]ngayNhip{ngayThu(1, 5, 0, "mua"), ngayThu(1, 5, 0, "mua"), ngayThu(1, 5, 0, "mua")}).Weather[0]; x.DeliveryPercent != nil || so(x.RevenuePercent) != 0 {
		t.Fatalf("không có đơn giao: %+v", x)
	}
}

func TestI014_ThuVaGioDong(t *testing.T) {
	a, b, c := ngayThu(0, 100, 0), ngayThu(0, 201, 0), ngayThu(6, 160, 0)
	a.gio[2], b.gio[2], c.gio[2], c.gio[3] = 4, 7, 6, 5
	out := tinhNhip([]ngayNhip{a, b, c})
	if len(out.Weekdays) != 7 || out.Weekdays[0].Weekday != 1 || out.Weekdays[0].Days != 2 || so(out.Weekdays[0].RevenuePerDayVnd) != 151 || !reflect.DeepEqual(out.Weekdays[0].Orders, []int64{0, 0, 6, 0, 0, 0, 0, 0, 0, 0}) {
		t.Fatalf("thứ Hai: %+v", out.Weekdays[0])
	}
	if x := out.Weekdays[1]; x.Days != 0 || x.RevenuePerDayVnd != nil || x.Orders == nil || len(x.Orders) != 0 {
		t.Fatalf("thứ không bán: %+v", x)
	}
	// 5,5 làm tròn thành 6 bằng Chủ nhật, nhưng đỉnh xét số chưa làm tròn.
	if *out.BusiestWeekday != 7 || *out.BusiestSlot != (DinhGio{Weekday: 7, Start: "07:00", Orders: 6}) || *out.PeakFrom != "07:00" || *out.QuietFrom != "07:30" {
		t.Fatalf("đỉnh: %d %+v %s", *out.BusiestWeekday, *out.BusiestSlot, *out.PeakFrom)
	}
	if x := tinhNhip(nil); x.BusiestWeekday != nil || x.BusiestSlot != nil || x.PeakFrom != nil || x.Weather == nil || len(x.Weekdays) != 7 {
		t.Fatalf("khoảng trống: %+v", x)
	}
}

func TestI014_KhoangNhip(t *testing.T) {
	for _, c := range []struct {
		code, tu, den, homNay string
		het                   bool
		mTu, mDen             string
	}{
		{"week", "2026-10-12", "2026-10-16", "2026-10-16", true, "2026-09-19", "2026-10-16"},
		{"week", "2026-10-12", "2026-10-16", "2026-10-16", false, "2026-09-18", "2026-10-15"},
		{"week", "2026-10-05", "2026-10-11", "2026-10-16", false, "2026-09-14", "2026-10-11"},
		{"month", "2026-10-01", "2026-10-16", "2026-10-16", false, "2026-10-01", "2026-10-15"},
		{"month", "2026-10-01", "2026-10-01", "2026-10-01", false, "2026-10-01", "2026-09-30"},
		{"year", "2025-01-01", "2025-12-31", "2026-10-16", false, "2025-01-01", "2025-12-31"},
	} {
		tu, den, err := khoangNhip(DauKy{Code: c.code, From: c.tu, To: c.den, Today: c.homNay}, c.het)
		if err != nil || tu != c.mTu || den != c.mDen {
			t.Fatalf("%+v: %s %s %v", c, tu, den, err)
		}
	}
}

func TestI014_NhipKyDocDungSo(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	// t_bill tạo đơn lúc 08:00. Thứ Hai 14/3/1994 có một đơn giao, một đơn đến lấy, một đơn huỷ không hoá đơn; thứ Ba một đơn.
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED;
DO $$ DECLARE b bigint; s bigint; BEGIN
 PERFORM pg_temp.t_bill('1994-03-14',1000,'delivery'), pg_temp.t_bill('1994-03-14',500,'pickup'), pg_temp.t_order('1994-03-14','pickup','cancelled'), pg_temp.t_bill('1994-03-15',700,'pickup'), pg_temp.t_bill('1994-03-17',900,'delivery');
 INSERT INTO weather_day(sale_date,rainy) VALUES('1994-03-14',true);
 -- Bàn có hoá đơn, gọi hai đơn mà một đơn đã huỷ: chỉ một đơn vào giờ 08:00 của thứ Ba.
 INSERT INTO dining_table(label) VALUES('tky06 bàn') RETURNING id INTO b;
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed) VALUES(s,b,true);
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at) SELECT 'staff_pos',x,s,b,gen_random_uuid()::text,'1994-03-15T08:00+07' FROM unnest(ARRAY['completed','cancelled']) x;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,100,100,'1994-03-15','1994-03-15T09:00+07');
END $$;`)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(gio int, period string) NhipKy {
		out, e := docNhipKy(ctx, tx, time.Date(1994, 3, 17, gio, 0, 0, 0, loc).UTC(), period, "1994-03-17")
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	sang, trua := doc(9, "month"), doc(11, "month")
	if sang.Sample.SaleDays != 2 || sang.Sample.To != "1994-03-16" || trua.Sample.SaleDays != 3 || trua.Sample.To != "1994-03-17" || sang.Sample.DaysWithoutWeather != 1 {
		t.Fatalf("hôm nay chỉ vào sau giờ bán: %+v %+v", sang.Sample, trua.Sample)
	}
	if x := sang.Weekdays[0]; so(x.RevenuePerDayVnd) != 1500 || !reflect.DeepEqual(x.Orders, []int64{0, 0, 0, 0, 2, 0, 0, 0, 0, 0}) {
		t.Fatalf("thứ Hai: %+v", x)
	}
	if x := sang.Weekdays[1]; x.Orders[4] != 2 {
		t.Fatalf("đơn huỷ của bàn có hoá đơn vẫn vào giờ đông: %+v", x)
	}
	if len(sang.Weather) != 1 || sang.Weather[0].Code != "mua" || sang.Weather[0].Days != 1 {
		t.Fatalf("thời tiết: %+v", sang.Weather)
	}
	ds, err := newRepository(tx).docNgayNhip(ctx, "1994-03-14", "1994-03-17")
	if err != nil || len(ds) != 3 || ds[0].giao != 1 || ds[1].giao != 0 || ds[2].giao != 1 {
		t.Fatalf("đơn giao từng ngày: %+v %v", ds, err)
	}
}
