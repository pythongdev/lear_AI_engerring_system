package tongket

// TKY-13 — số đo trước, sau của một việc thử và luật chọn việc nên sửa. Dữ liệu 1994, lùi lại sau ca.

import (
	"context"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

func TestI021_KetQuaTruocSauTheoHuongTot(t *testing.T) {
	du := func(tu int64) tongDo { return tongDo{tu: tu * 14, mau: 14, ngay: 14} }
	so := func(n int64) *int64 { return &n }
	for _, c := range []struct {
		ten, ma    string
		truoc, sau tongDo
		muon       string
		phanTram   *int64
	}{
		{"tiền bán lên đúng 8%", DoTienBan, du(100), du(108), KqTotHon, so(8)},
		{"tiền bán lên 7%", DoTienBan, du(100), du(107), KqNhuCu, so(7)},
		{"tiền bán xuống đúng 8%", DoTienBan, du(100), du(92), KqKemHon, so(-8)},
		{"tiền bán xuống 7%", DoTienBan, du(100), du(93), KqNhuCu, so(-7)},
		{"phút chờ xuống là tốt", DoCho, du(100), du(92), KqTotHon, so(-8)},
		{"phút chờ lên là kém", DoCho, du(100), du(108), KqKemHon, so(8)},
		{"nguyên liệu xuống là tốt", DoNguyen, du(40), du(30), KqTotHon, so(-25)},
		{"bàn đợi lên là kém", DoBanDoi, du(1), du(2), KqKemHon, so(100)},
		{"chưa đối soát xuống là tốt", DoChuaXong, du(100), du(50), KqTotHon, so(-50)},
		{"đơn giao xuống là kém", DoGiao, du(4), du(2), KqKemHon, so(-50)},
		{"suất bán lên là tốt", DoMon, du(4), du(6), KqTotHon, so(50)},
		{"trước là 0, sau có bàn đợi", DoBanDoi, du(0), du(1), KqKemHon, nil},
		{"trước là 0, sau có đơn giao", DoGiao, du(0), du(1), KqTotHon, nil},
		{"cả hai bên 0", DoBanDoi, du(0), du(0), KqNhuCu, nil},
		{"trước 13 ngày", DoTienBan, tongDo{1300, 13, 13}, du(200), KqDangThu, nil},
		{"sau 13 ngày", DoTienBan, du(100), tongDo{2600, 13, 13}, KqDangThu, nil},
		{"chưa có gì", DoTienBan, tongDo{}, tongDo{}, KqDangThu, nil},
	} {
		kq, p := xetKetQua(c.ma, c.truoc, c.sau)
		if kq != c.muon || !reflect.DeepEqual(p, c.phanTram) {
			t.Errorf("%s: ra %s %v, cần %s %v", c.ten, kq, p, c.muon, c.phanTram)
		}
	}
}

func TestI021_KhoangTruocSau(t *testing.T) {
	for _, c := range []struct {
		start, homNay, dau string
		muon               khoangDo
	}{
		{"1994-06-01", "1994-08-01", "1994-01-01", khoangDo{"1994-05-04", "1994-05-31", "1994-06-01", "1994-06-28"}},
		{"1994-06-01", "1994-06-10", "1994-05-20", khoangDo{"1994-05-20", "1994-05-31", "1994-06-01", "1994-06-09"}},
	} {
		if k, err := khoangCua(c.start, c.homNay, c.dau); err != nil || k != c.muon {
			t.Errorf("%s ở %s: %+v %v", c.start, c.homNay, k, err)
		}
	}
	// Thử từ hôm nay: chưa có ngày sau nào; thử đúng ngày đầu tiên có số: chưa có ngày trước nào.
	k, _ := khoangCua("1994-06-01", "1994-06-01", "1994-06-01")
	if benDo(DoTienBan, k.truocTu, k.truocDen, tongDo{}) != nil || benDo(DoTienBan, k.sauTu, k.sauDen, tongDo{}) != nil {
		t.Errorf("%+v", k)
	}
}

func TestI021_NgayThieuSoKhongVaoSoDo(t *testing.T) {
	x := ngayDep()
	x.don = []donDoi{{1, gioDongTu, 300, false}, {2, gioDongTu, 60, true}, {3, gioDongDen, 6000, false}}
	if p := x.do(DoCho); p != (phanDo{300, 60, true}) {
		t.Errorf("phút chờ: %+v", p)
	}
	x.don = lauBan(4, 0, true)
	if p := x.do(DoCho); p.co {
		t.Errorf("không đơn nào có vết mà vẫn đo: %+v", p)
	}
	if p := x.do(DoBanDoi); p.co {
		t.Errorf("chưa biết bàn nào đợi lâu mà vẫn đo: %+v", p)
	}
	x = ngayDep()
	if p := x.do(DoChuaXong); p != (phanDo{0, 1, true}) {
		t.Errorf("đã đối soát: %+v", p)
	}
	x.daDoiSoat = false
	if p := x.do(DoChuaXong); p != (phanDo{100, 1, true}) {
		t.Errorf("chưa đối soát: %+v", p)
	}
	tien := int64(300)
	d := DayProfit{RevenueVnd: 1000, Lines: []DongLai{{Code: KhoanNguyenLieu, AmountVnd: &tien, Status: TamTinh}}}
	if p := doNguyenLieu(d); p.co {
		t.Errorf("sổ nguyên liệu trống vẫn được đo: %+v", p)
	}
	d.Supplies.Items = []NguyenLieuNgay{{CostVnd: &tien}}
	if p := doNguyenLieu(d); p != (phanDo{30000, 1000, true}) {
		t.Errorf("nguyên liệu: %+v", p)
	}
	d.Lines[0].Status = ConThieu
	if p := doNguyenLieu(d); p.co || p.mau != 0 {
		t.Errorf("ngày thiếu số nguyên liệu vẫn được đo: %+v", p)
	}
}

const soDoFixture = `
DO $$
DECLARE d date;
BEGIN
 FOR d IN SELECT n::date FROM generate_series(date '1994-05-04', date '1994-05-31', interval '1 day') n LOOP
  PERFORM pg_temp.t_mang(d,'lên',10), pg_temp.t_mang(d,'suất 1',2);
 END LOOP;
 -- Sau khi thử: mỗi ngày thêm một hoá đơn 160, món lên bớt còn 9.
 FOR d IN SELECT n::date FROM generate_series(date '1994-06-01', date '1994-06-30', interval '1 day') n LOOP
  PERFORM pg_temp.t_mang(d,'lên',9), pg_temp.t_mang(d,'suất 1',3), pg_temp.t_bill(d,160);
 END LOOP;
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`

func TestI014_SoDoBangSoCuaKhoiVaDoiKetQuaKhiDuNgay(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `SELECT set_config('shop.actor_person_id',(SELECT min(id)::text FROM person),true),set_config('shop.revision_reason','thử',true)`)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, monKyFixture)
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED;`+soDoFixture)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	var mon, suat int64
	if err = tx.QueryRow(ctx, `SELECT (SELECT id FROM menu_item WHERE name='tky05 lên'),(SELECT id FROM menu_combo WHERE name='tky05 suất 1')`).Scan(&mon, &suat); err != nil {
		t.Fatal(err)
	}
	const ngay = "1994-06-01"
	viec := []CanDo{{Start: ngay, Metric: DoTienBan}, {Start: ngay, Metric: DoMon, MenuItemID: &mon}, {Start: ngay, Metric: DoMon, MenuComboID: &suat}, {Start: ngay, Metric: DoCho}, {Start: ngay, Metric: DoNguyen}, {Start: "1994-05-10", Metric: DoTienBan}}
	doc := func(homNay string) []KetQuaDo {
		t.Helper()
		moc, e := time.ParseInLocation("2006-01-02 15:04", homNay+" 00:30", loc)
		if e != nil {
			t.Fatal(e)
		}
		out, e := DocKetQua(ctx, tx, moc.UTC(), viec)
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	// Hôm nay 14/6: mới 13 ngày xong, hôm nay có bán cũng không tính.
	if x := doc("1994-06-14")[0]; x.Outcome != KqDangThu || x.ChangePercent != nil || x.After.Days != 13 || x.Before.Days != 28 || x.Finished {
		t.Fatalf("%+v %+v", x, x.After)
	}
	repo := newRepository(tx)
	for _, homNay := range []string{"1994-06-15", "1994-06-29", "1994-07-20"} {
		ra := doc(homNay)
		x := ra[0]
		so, e := repo.docSoKyDai(ctx, x.After.From, x.After.To, x.After.Days)
		if e != nil {
			t.Fatal(e)
		}
		if x.Outcome != KqTotHon || *x.ChangePercent != 8 || *x.Before.Value != "2000" || *x.After.Value != "2160" || *so.RevenuePerSaleDayVnd != 2160 || x.Finished != (homNay != "1994-06-15") {
			t.Fatalf("%s: %+v trước %+v sau %+v", homNay, x, x.Before, x.After)
		}
		if homNay != "1994-06-15" && (x.After.To != "1994-06-28" || x.After.Days != 28) {
			t.Fatalf("bên sau quá 28 ngày: %+v", x.After)
		}
		if y := ra[1]; y.Outcome != KqKemHon || *y.ChangePercent != -10 || *y.Before.Value != "10.0" || *y.After.Value != "9.0" {
			t.Fatalf("món: %+v", y)
		}
		if y := ra[2]; y.Outcome != KqTotHon || *y.ChangePercent != 50 {
			t.Fatalf("suất: %+v", y)
		}
		// Không đơn nào có vết ra món, không ngày nào đủ số nguyên liệu: chưa kết luận, không ra 0.
		for _, y := range ra[3:5] {
			if y.Outcome != KqDangThu || y.Before.Value != nil || y.After.Value != nil || y.After.Days != 0 {
				t.Fatalf("thiếu số mà vẫn ra kết quả: %+v %+v", y, y.After)
			}
		}
		// Bên trước chỉ có 6 ngày bán trong 28 ngày lịch.
		if y := ra[5]; y.Outcome != KqDangThu || y.Before.Days >= NgayDuSo || y.After.Days != 28 {
			t.Fatalf("bên trước thiếu ngày: %+v %+v", y, y.Before)
		}
	}
}

func TestI021_ChonViecNenSua(t *testing.T) {
	moiManDeuCo(t)
	delete(chuaCoManGhi, DkKet)
	dem := func(ngay string, sua func(*ngayVanHanh)) ngayVanHanh {
		x := ngayDep()
		x.ngay = ngay
		sua(&x)
		return x
	}
	kho := func(x *ngayVanHanh) { x.don = lauBan(4, 700, false) }
	chay := func(ngay []ngayVanHanh, nl NguyenLieuCuaKy, mon MonCuaKy) []ViecSua {
		return chonViecSua(VanHanhKy{Current: gomVanHanh(ngay)}, ngay, nl, mon)
	}
	if ra := chay([]ngayVanHanh{ngayDep()}, NguyenLieuCuaKy{}, MonCuaKy{}); len(ra) != 0 || ra == nil {
		t.Fatalf("ngày đẹp mà có việc cần sửa: %+v", ra)
	}
	chu := func(s string) *string { return &s }
	so := func(n int64) *int64 { return &n }
	ngay := []ngayVanHanh{
		dem("2026-01-03", kho), // thứ Bảy
		dem("2026-01-05", func(x *ngayVanHanh) { x.don = lauBan(2, 700, false) }),
		dem("2026-01-06", func(x *ngayVanHanh) { x.khaiNguoi = 3 }),
		dem("2026-01-07", func(x *ngayVanHanh) { x.daDoiSoat = false }),
	}
	nl := NguyenLieuCuaKy{RevenuePercent: so(38), PriceChanges: []GiaDoiKy{{Name: "Thịt vai", ChangePercent: 3}, {Name: "Gạo", ChangePercent: -9}}}
	mon := MonCuaKy{
		Combos: []MonTrongKy{{ID: 7, Name: "Suất trứng", Movement: MonXuong, BasePerSaleDay: chu("20.0"), PerSaleDay: chu("15.0"), ChangePercent: so(-25)}, {ID: 8, Name: "Suất mới", Movement: MonMoi, PerSaleDay: chu("1.0")}},
		Items:  []MonTrongKy{{ID: 1, Name: "Trứng", Movement: MonXuong, BasePerSaleDay: chu("20.0"), PerSaleDay: chu("15.0"), ChangePercent: so(-25)}, {ID: 2, Name: "Chả", Movement: MonXuong, BasePerSaleDay: chu("1.0"), PerSaleDay: chu("0.2"), ChangePercent: so(-80)}},
	}
	ra := chay(ngay, nl, mon)
	ma := []string{}
	for _, x := range ra {
		ma = append(ma, x.Code)
	}
	// Năm luật cùng trúng thì chỉ bốn việc đầu.
	if !reflect.DeepEqual(ma, []string{SuaCho, SuaGiaMua, SuaThieuTay, SuaMonXuong}) {
		t.Fatalf("%v", ma)
	}
	if x := ra[0]; *x.LongWaitTables != 6 || *x.WeekendPercent != 67 || !*x.WeekendFocus || *x.Days != 1 || x.MetricCode != DoBanDoi {
		t.Fatalf("%+v", x)
	}
	if x := ra[1]; *x.Name != "Thịt vai" || *x.ChangePercent != 3 || *x.RevenuePercent != 38 {
		t.Fatalf("%+v", x)
	}
	if x := ra[2]; *x.Days != 1 || *x.PeakWaitMinutes != "5.0" {
		t.Fatalf("%+v", x)
	}
	if x := ra[3]; *x.Name != "Suất trứng" || *x.MenuComboID != 7 || x.MenuItemID != nil || *x.PerSaleDay != "15.0" {
		t.Fatalf("%+v", x)
	}
	nl.PriceChanges[0].ChangePercent = 2
	if ra = chay(ngay, nl, MonCuaKy{}); len(ra) != 3 || ra[2].Code != SuaKet || *ra[2].Days != 1 || !reflect.DeepEqual(ra[2].Dates, []string{"2026-01-07"}) {
		t.Fatalf("%+v", ra)
	}
	// Chưa có màn đếm két thì ngày chưa đếm không thành việc cần sửa.
	chuaDem := []ngayVanHanh{dem("2026-01-08", func(x *ngayVanHanh) { x.daDem, x.daDoiSoat = false, false })}
	if ra = chay(chuaDem, NguyenLieuCuaKy{}, MonCuaKy{}); len(ra) != 1 {
		t.Fatalf("%+v", ra)
	}
	chuaCoManGhi[DkKet] = true
	if ra = chay(chuaDem, NguyenLieuCuaKy{}, MonCuaKy{}); len(ra) != 0 {
		t.Fatalf("%+v", ra)
	}
}
