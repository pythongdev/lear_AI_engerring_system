package tongket

// TKY-15 — năm điều kiện mở rộng, mỗi điều ở cả ba giá trị; điều chưa biết không bao giờ thành đạt; chưa đủ ba tháng trọn thì không trả điều kiện hay hướng nào;
// kín bàn đọc đúng số bàn của từng ngày. Dữ liệu 1994, lùi lại sau ca.

import (
	"context"
	"encoding/json"
	"reflect"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/khoanchi"
	"banhcuon/be/internal/testhelper"
)

func TestI021_KinBanBaGiaTri(t *testing.T) {
	kin, khong, mo := ngayKinBan{3, 3, 0}, ngayKinBan{3, 2, 0}, ngayKinBan{3, 2, 1}
	for _, c := range []struct {
		ten  string
		ban  []ngayKinBan
		muon DkKinBan
	}{
		{"đúng nửa số ngày", []ngayKinBan{kin, khong}, DkKinBan{MrDat, 2, 1, 0, 3}},
		{"chưa tới nửa", []ngayKinBan{kin, khong, khong}, DkKinBan{MrChua, 3, 1, 0, 3}},
		{"ngày chưa rõ đủ làm đổi kết luận", []ngayKinBan{kin, mo, khong}, DkKinBan{MrThieuSo, 3, 1, 1, 3}},
		{"ngày chưa rõ không đổi được kết luận", []ngayKinBan{mo, khong, khong}, DkKinBan{MrChua, 3, 0, 1, 3}},
		{"chưa khai bàn nào", []ngayKinBan{{0, 0, 0}}, DkKinBan{MrThieuSo, 1, 0, 1, 0}},
		{"chưa ngày nào bán xong", nil, DkKinBan{MrThieuSo, 0, 0, 0, 0}},
	} {
		ngay, ban := []ngayVanHanh{}, map[string]ngayKinBan{}
		for i, b := range c.ban {
			d := time.Date(2026, 1, 5+i, 0, 0, 0, 0, time.UTC).Format(time.DateOnly)
			ngay, ban[d] = append(ngay, ngayVanHanh{ngay: d}), b
		}
		if g := xetKinBan(ngay, ban); g != c.muon {
			t.Errorf("%s: %+v", c.ten, g)
		}
	}
}

func TestI021_TronTruTamTrenMuoi(t *testing.T) {
	for _, c := range []struct {
		ngay, tron, thieu int64
		muon              string
	}{{10, 8, 2, MrDat}, {10, 7, 0, MrChua}, {10, 7, 1, MrThieuSo}, {10, 0, 7, MrChua}, {10, 0, 10, MrThieuSo}, {0, 0, 0, MrThieuSo}} {
		if g := xetTronTru(SoVanHanh{Days: c.ngay, SmoothDays: c.tron, IncompleteDays: c.thieu}); g.Status != c.muon {
			t.Errorf("%+v: %+v", c, g)
		}
	}
}

func TestI021_VangMotNguoiVanRaMonDuoiMuoiMotPhut(t *testing.T) {
	thieu := func(giay int64) ngayVanHanh {
		x := ngayDep()
		x.khaiNguoi, x.don = 3, lauBan(1, giay, false)
		return x
	}
	du := ngayDep()
	du.don = lauBan(4, 6000, false) // ngày đủ người mà chậm thì không nói gì về lúc vắng
	for _, c := range []struct {
		ten  string
		ds   []ngayVanHanh
		muon string
		cho  string
	}{
		{"dưới mốc", []ngayVanHanh{thieu(650), du}, MrDat, "10.8"}, {"đúng mốc", []ngayVanHanh{thieu(660)}, MrChua, "11.0"},
		{"làm tròn lên thành mốc thì không khen", []ngayVanHanh{thieu(658)}, MrChua, "11.0"}, {"không ngày nào vắng", []ngayVanHanh{du}, MrThieuSo, ""},
	} {
		g := xetVangNguoi(c.ds)
		if g.Status != c.muon || (g.PeakWaitMinutes == nil) != (c.cho == "") || g.PeakWaitMinutes != nil && *g.PeakWaitMinutes != c.cho {
			t.Errorf("%s: %+v", c.ten, g)
		}
	}
	khongVet := thieu(60)
	khongVet.don = lauBan(1, 60, true)
	if g := xetVangNguoi([]ngayVanHanh{khongVet}); g.Status != MrThieuSo || g.ShortHandedDays != 1 {
		t.Errorf("vắng người mà không đơn nào có vết: %+v", g)
	}
}

func TestI021_KhachCuQuayLaiNhieuHon(t *testing.T) {
	n := func(x int64) *int64 { return &x }
	for _, c := range []struct {
		nay, cu *int64
		muon    string
	}{{n(31), n(30), MrDat}, {n(30), n(30), MrChua}, {n(29), n(30), MrChua}, {n(40), nil, MrThieuSo}, {nil, n(30), MrThieuSo}} {
		if g := xetKhachCu(KhachQuayLai{ReturningPercent: c.nay, PreviousReturningPercent: c.cu}); g.Status != c.muon {
			t.Errorf("%+v", g)
		}
	}
}

func TestI021_LaiBaThangLien(t *testing.T) {
	thang := [SoThangLai]khoangThang{{"2026-01-01", "2026-01-31"}, {"2026-02-01", "2026-02-28"}, {"2026-03-01", "2026-03-31"}}
	// Mỗi tháng một ngày bán 100 đồng, một khoản tiền nhà là toàn bộ tiền chi.
	ngay := func(i int, lai int64, co, nha string) DayProfit {
		nha1 := 100 - lai - 2
		mot, chi := int64(1), 100-lai
		k := khoanchi.KhoanThang{CategoryID: 1, Name: "Tiền nhà", Status: nha, Day: &nha1}
		return DayProfit{SaleDate: thang[i].tu, RevenueVnd: 100, ExpenseTotalVnd: chi, ProfitVnd: lai, Status: co, thang: []khoanchi.KhoanThang{k}, Lines: []DongLai{{Code: KhoanNguyenLieu, AmountVnd: &mot, Status: DaChot}, {Code: KhoanCong, AmountVnd: &mot, Status: DaChot}}}
	}
	ba := func(a, b, c DayProfit) []DayProfit { return []DayProfit{a, b, c} }
	du := func(i int, lai int64) DayProfit { return ngay(i, lai, DaChot, khoanchi.DaGhiHoaDon) }
	// boNha giữ nguyên lãi, chuyển tiền nhà sang một khoản chi khác.
	boNha := func(d DayProfit) DayProfit {
		d.Other = []KhoanNgay{{CategoryID: 9, CategoryName: "Xăng", AmountVnd: *d.thang[0].Day}}
		d.thang = nil
		return d
	}
	for _, c := range []struct {
		ten       string
		ds        []DayProfit
		muon      string
		tru, vang []string
	}{
		{"cả ba tháng đúng mốc", ba(du(0, 20), du(1, 25), du(2, 20)), MrDat, []string{"Tiền nhà"}, []string{}},
		{"một tháng dưới mốc", ba(du(0, 40), du(1, 19), du(2, 40)), MrChua, []string{"Tiền nhà"}, []string{}},
		{"tháng cuối tạm lấy tiền nhà tháng trước", ba(du(0, 40), du(1, 40), ngay(2, 40, TamTinh, khoanchi.TamThangCu)), MrThieuSo, []string{}, []string{"Tiền nhà"}},
		{"còn thiếu số nhưng đã có tháng chốt dưới mốc", ba(du(0, 10), du(1, 40), ngay(2, 40, TamTinh, khoanchi.TamThangCu)), MrChua, []string{}, []string{"Tiền nhà"}},
		{"không có khoản tháng nào", ba(boNha(du(0, 40)), boNha(du(1, 40)), boNha(du(2, 40))), MrThieuSo, []string{}, []string{}},
		{"tiền nhà chỉ có ở một tháng", ba(du(0, 40), boNha(du(1, 40)), boNha(du(2, 40))), MrThieuSo, []string{}, []string{"Tiền nhà"}},
		{"không khoản tháng nào mà đã dưới mốc", ba(boNha(du(0, 40)), boNha(du(1, 10)), boNha(du(2, 40))), MrChua, []string{}, []string{}},
		{"thiếu hẳn một tháng", []DayProfit{du(0, 40), du(2, 40)}, MrThieuSo, []string{}, []string{"Tiền nhà"}},
	} {
		g, err := xetLaiBaThang(thang, c.ds)
		if err != nil {
			t.Fatal(err)
		}
		if g.Status != c.muon || !reflect.DeepEqual(g.DeductedNames, c.tru) || !reflect.DeepEqual(g.MissingNames, c.vang) || len(g.Months) != 3 {
			t.Errorf("%s: %+v", c.ten, g)
		}
	}
}

// Ba tháng không ai ghi nguyên liệu, tiền công: tiền chi bằng 0 thì lãi 100%, nhưng đó là chưa ghi chứ không phải đạt.
func TestI021_LaiKhongKhoanNaoThiChuaDuSo(t *testing.T) {
	khong := int64(0)
	ds := []DayProfit{}
	thang := [SoThangLai]khoangThang{{"2026-01-01", "2026-01-31"}, {"2026-02-01", "2026-02-28"}, {"2026-03-01", "2026-03-31"}}
	for _, x := range thang {
		ds = append(ds, DayProfit{SaleDate: x.tu, RevenueVnd: 100, ProfitVnd: 100, Status: DaChot, Lines: []DongLai{{Code: KhoanNguyenLieu, AmountVnd: &khong, Status: DaChot}, {Code: KhoanCong, AmountVnd: &khong, Status: DaChot}}})
	}
	g, err := xetLaiBaThang(thang, ds)
	if err != nil || g.Status != MrThieuSo || !reflect.DeepEqual(g.MissingCodes, []string{KhoanNguyenLieu, KhoanCong}) {
		t.Fatalf("%+v %v", g, err)
	}
}

func TestI021_KetLuanMoRongChiNoiDieuDaChac(t *testing.T) {
	for _, c := range []struct {
		tt   string
		dat  int64
		muon string
	}{
		{"ddddd", 5, KetDu}, {"ddddc", 4, KetGanDu}, {"dddcc", 3, KetGanDu}, {"dddc?", 3, KetGanDu}, {"ddccc", 2, KetChuaNen}, {"??ccc", 0, KetChuaNen},
		{"dddd?", 4, KetThieuSo}, {"ddcc?", 2, KetThieuSo}, {"?????", 0, KetThieuSo},
	} {
		s := make([]string, 5)
		for i, x := range c.tt {
			s[i] = map[rune]string{'d': MrDat, 'c': MrChua, '?': MrThieuSo}[x]
		}
		dat, ket := ketLuan(NamDieuKien{DkKinBan{Status: s[0]}, DkLai{Status: s[1]}, DkTronTru{Status: s[2]}, DkVangNguoi{Status: s[3]}, DkKhachCu{Status: s[4]}})
		if dat != c.dat || ket != c.muon {
			t.Errorf("%s: %d %s", c.tt, dat, ket)
		}
	}
}

func TestI014_BaThangTronVaNgayDuSo(t *testing.T) {
	for _, c := range []struct{ den, homNay, tu, het string }{
		{"2026-12-26", "2026-12-26", "2026-09-01", "2026-11-30"}, {"2026-03-31", "2026-03-31", "2025-12-01", "2026-02-28"},
		{"2026-03-31", "2026-04-01", "2026-01-01", "2026-03-31"}, {"2028-02-29", "2028-05-01", "2027-12-01", "2028-02-29"},
	} {
		g, err := baThangTron(c.den, c.homNay)
		if err != nil || g[0].tu != c.tu || g[2].den != c.het {
			t.Errorf("%+v: %+v %v", c, g, err)
		}
	}
	for dau, muon := range map[string]string{"2026-12-14": "2027-04-01", "2027-01-01": "2027-04-01", "2026-01-31": "2026-05-01"} {
		if g, err := ngayDuThang(&dau); err != nil || *g != muon {
			t.Errorf("%s: %v %v", dau, g, err)
		}
	}
	if g, err := ngayDuThang(nil); g != nil || err != nil {
		t.Error("máy chưa có số mà vẫn hẹn ngày")
	}
}

func TestI014_HuongGiaoThieuSoThiDeTrong(t *testing.T) {
	so := SoKyDai{ByChannel: []KenhDoanhThu{{GroupCode: "table_session", TotalVnd: 900, OrderCount: 9}, {GroupCode: loaiGiao, TotalVnd: 160000, OrderCount: 4}}}
	lai := func(tien int64, co string) *LaiKy {
		return &LaiKy{RevenueVnd: 1000, Items: []KhoanKy{{Code: KhoanNguyenLieu, AmountVnd: &tien, Status: co}}}
	}
	// 40.000 một đơn, nguyên liệu 40% còn 24.000; hai giờ 54.000 thì cần 3 đơn.
	g := tinhHuongGiao(9, 4, so, lai(400, TamTinh), 27000)
	if *g.LateOrdersPerDay != "2.3" || *g.PerOrderVnd != 40000 || *g.MarginPerOrderVnd != 24000 || *g.HourlyRateVnd != 27000 || *g.PersonCostVnd != 54000 || *g.BreakEvenOrders != 3 || g.LateFrom != "07:00" || g.LateTo != "09:00" || g.Hours != 2 {
		t.Fatalf("%+v", g)
	}
	if g = tinhHuongGiao(9, 4, so, lai(400, DaChot), 24000); *g.BreakEvenOrders != 2 {
		t.Fatalf("chia hết: %d", *g.BreakEvenOrders)
	}
	if g = tinhHuongGiao(9, 4, so, lai(400, DaChot), 0); g.HourlyRateVnd != nil || g.PersonCostVnd != nil || g.BreakEvenOrders != nil || g.MarginPerOrderVnd == nil {
		t.Fatalf("chưa có mức giờ: %+v", g)
	}
	if g = tinhHuongGiao(9, 4, so, lai(400, ConThieu), 27000); g.MarginPerOrderVnd != nil || g.BreakEvenOrders != nil || g.PersonCostVnd == nil {
		t.Fatalf("nguyên liệu còn thiếu số: %+v", g)
	}
	if g = tinhHuongGiao(9, 4, so, lai(0, DaChot), 27000); g.MarginPerOrderVnd != nil || g.BreakEvenOrders != nil {
		t.Fatalf("chưa ghi nguyên liệu mà coi như không tốn: %+v", g)
	}
	if g = tinhHuongGiao(9, 4, so, lai(1000, DaChot), 27000); g.BreakEvenOrders != nil {
		t.Fatalf("bán không lời mà vẫn ra số đơn hoà vốn: %+v", g)
	}
	if g = tinhHuongGiao(0, 0, SoKyDai{}, nil, 27000); g.PerOrderVnd != nil || g.LateOrdersPerDay != nil {
		t.Fatalf("kỳ trống: %+v", g)
	}
}

func TestI014_ThemGioTheoNuaGioDongVaCuoi(t *testing.T) {
	a, b := ngayNhip{}, ngayNhip{}
	a.gio[3], b.gio[3], a.gio[9] = 4, 5, 4
	if g := tinhThemGio([]ngayNhip{a, b}); *g.PeakStart != "07:30" || *g.PeakOrders != "4.5" || g.LastStart != "10:30" || *g.LastOrders != "2.0" || !g.LateMorningQuiet {
		t.Fatalf("%+v", g)
	}
	b.gio[9] = 1
	if g := tinhThemGio([]ngayNhip{a, b}); g.LateMorningQuiet {
		t.Fatal("nửa giờ cuối quá nửa lúc đông mà vẫn gọi là vắng")
	}
	if g := tinhThemGio(nil); g.PeakStart != nil || g.LastOrders != nil || g.LateMorningQuiet {
		t.Fatalf("chưa có ngày nào: %+v", g)
	}
}

const moRongFixture = `SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_ngoi(vao timestamptz, ra timestamptz, VARIADIC ban text[]) RETURNS void LANGUAGE plpgsql AS $$
DECLARE s bigint;
BEGIN
 INSERT INTO table_session(status,created_at) VALUES('closed',vao) RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed,created_at) SELECT s,id,true,vao FROM dining_table WHERE label = ANY(ban);
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,1000,1000,(ra AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,ra);
END $$;
DO $$
DECLARE o bigint; p bigint; nguoi bigint := current_setting('shop.actor_person_id')::bigint;
BEGIN
 INSERT INTO dining_table(label,created_at) VALUES('mr1','1990-01-01'),('mr2','1990-01-01'),('mr3','1990-01-01'),('mr4','1994-03-16T05:00+07');
 PERFORM pg_temp.t_ngoi('1993-11-30T07:00+07','1993-11-30T08:00+07','mr1');
 -- 11/3 ba bàn ghép một phiên: kín. 12/3 hai bàn, bàn thứ ba nhập bù từ sổ giấy nên không rõ giờ ngồi.
 PERFORM pg_temp.t_ngoi('1994-03-11T07:00+07','1994-03-11T08:00+07','mr1','mr2','mr3');
 PERFORM pg_temp.t_ngoi('1994-03-12T07:00+07','1994-03-12T08:00+07','mr1'), pg_temp.t_ngoi('1994-03-12T07:10+07','1994-03-12T08:00+07','mr2'), pg_temp.t_ngoi('1994-03-14T20:00+07','1994-03-12T08:00+07','mr3');
 -- 14/3 cả ba bàn cùng có khách một phút. 15/3 bàn thứ ba vào đúng lúc bàn đầu ra, và bàn hai có hai lượt: nhiều nhất hai bàn một lúc.
 PERFORM pg_temp.t_ngoi('1994-03-14T07:00+07','1994-03-14T08:00+07','mr1'), pg_temp.t_ngoi('1994-03-14T07:30+07','1994-03-14T08:30+07','mr2'), pg_temp.t_ngoi('1994-03-14T07:59+07','1994-03-14T09:00+07','mr3');
 PERFORM pg_temp.t_ngoi('1994-03-15T07:00+07','1994-03-15T08:00+07','mr1'), pg_temp.t_ngoi('1994-03-15T07:10+07','1994-03-15T07:40+07','mr2'), pg_temp.t_ngoi('1994-03-15T07:40+07','1994-03-15T08:30+07','mr2'), pg_temp.t_ngoi('1994-03-15T08:00+07','1994-03-15T09:00+07','mr3');
 -- Hôm nay 16/3 có bốn bàn: đủ bốn cũng không vào điều kiện nào.
 PERFORM pg_temp.t_ngoi('1994-03-16T07:00+07','1994-03-16T08:00+07','mr1','mr2','mr3','mr4');
 FOR i IN 0..1 LOOP
  INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,customer_name,delivery_address,customer_needed_at,submission_code,created_at)
  VALUES('delivery','completed','door_delivery','0912345678','mr khách','địa chỉ','1994-03-15T09:30+07',gen_random_uuid()::text,timestamptz '1994-03-15T06:59+07'+i*interval '1 minute') RETURNING id INTO o;
  INSERT INTO bill(sales_order_id,due_vnd,cash_vnd,booked_at,sale_date) VALUES(o,5000,5000,'1994-03-15T09:40+07','1994-03-15');
 END LOOP;
 INSERT INTO person(display_name) VALUES('mr An') RETURNING id INTO p;
 INSERT INTO hourly_rate(worker_person_id,effective_date,amount_vnd) VALUES(p,'1994-01-01',90000),(p,'1994-03-01',27000),(p,'1994-06-01',95000);
 INSERT INTO person(display_name) VALUES('mr Bình') RETURNING id INTO p;
 INSERT INTO hourly_rate(worker_person_id,effective_date,amount_vnd) VALUES(p,'1994-02-01',25000);
 INSERT INTO hourly_rate(worker_person_id,effective_date,amount_vnd,voided_at,voided_by_person_id) VALUES(p,'1994-03-02',99000,now(),nguoi);
END $$;`

func TestI001_MoRongDocDungSo(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `WITH p AS (INSERT INTO person(display_name,is_owner) VALUES('mr chủ',true) RETURNING id) SELECT set_config('shop.actor_person_id',(SELECT id::text FROM p),true)`)
	runFixture(t, tx, moRongFixture)
	ban, err := newRepository(tx).docKinBan(ctx, "1994-03-11", "1994-03-16")
	if err != nil || !reflect.DeepEqual(ban, map[string]ngayKinBan{"1994-03-11": {3, 3, 0}, "1994-03-12": {3, 2, 1}, "1994-03-13": {3, 0, 0}, "1994-03-14": {3, 3, 0}, "1994-03-15": {3, 2, 0}, "1994-03-16": {4, 4, 0}}) {
		t.Fatalf("%+v %v", ban, err)
	}
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(gio int, period, date string) MoRongKy {
		t.Helper()
		out, e := docMoRong(ctx, tx, time.Date(1994, 3, 16, gio, 30, 0, 0, loc).UTC(), period, date)
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	out := doc(8, "month", "1994-03-16")
	if !out.EnoughMonths || *out.ReadyFrom != "1994-03-01" || out.Conditions.FullTables != (DkKinBan{MrDat, 4, 2, 1, 3}) || out.Conditions.Profit.Status != MrThieuSo || out.Conditions.Profit.Months[0].Month != "1993-12-01" || *out.Verdict != KetThieuSo {
		t.Fatalf("%+v %+v", out, out.Conditions)
	}
	// Sáng nay chưa bán xong nên bốn hướng cũng tính trên bốn ngày trước.
	g := out.Options.Delivery
	if g.LateOrders != 1 || *g.LateOrdersPerDay != "0.3" || *g.PerOrderVnd != 5000 || *g.HourlyRateVnd != 27000 || g.MarginPerOrderVnd != nil || *out.Options.AddOn.OrdersPerDay != "3.3" {
		t.Fatalf("%+v %+v", g, out.Options.AddOn)
	}
	if x := doc(12, "month", "1994-03-16"); *x.Options.AddOn.OrdersPerDay != "2.8" || x.Conditions.FullTables.Days != 4 {
		t.Fatalf("hết giờ bán: %+v", x.Options.AddOn)
	}
	// Đứng ở tháng 2 thì ba tháng trọn là 12, 1, 2; đứng ở tháng 1 thì mới có hai tháng.
	if x := doc(8, "month", "1994-02-10"); !x.EnoughMonths || x.Conditions.FullTables.Status != MrThieuSo {
		t.Fatalf("tháng 2: %+v", x)
	}
	it := doc(8, "month", "1994-01-10")
	if it.EnoughMonths || it.Conditions != nil || it.Options != nil || it.Verdict != nil || it.MetCount != nil || *it.ReadyFrom != "1994-03-01" {
		t.Fatalf("chưa đủ ba tháng: %+v", it)
	}
	ra, _ := json.Marshal(out)
	if strings.Contains(string(ra), "person_id") || strings.Contains(string(ra), "mr An") || strings.Contains(string(ra), "mr khách") {
		t.Fatal("phản hồi mang tên người")
	}
}
