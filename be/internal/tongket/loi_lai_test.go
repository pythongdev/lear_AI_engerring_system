// Phép chia phần trăm, tiền nguyên liệu và lãi của một ngày (TQ3-21, ADR-182 điểm 8 · 11 · 12). Viết TRƯỚC code.
package tongket

import (
	"math"
	"reflect"
	"testing"

	"banhcuon/be/internal/khoanchi"
	"banhcuon/be/internal/tiencong"
)

func tq321So(n int64) *int64 { return &n }

func TestI054_PhanTramCongDung100KhiLai(t *testing.T) {
	for _, c := range []struct {
		phan []int64
		tong int64
		muon []int64
	}{
		{[]int64{1, 1, 1}, 3, []int64{34, 33, 33}}, // bằng nhau thì khoản đứng trước nhận phần dư
		{[]int64{0, 0, 5}, 5, []int64{0, 0, 100}},
		{[]int64{995, 5}, 1000, []int64{100, 0}}, // cùng dư 0,5
		{[]int64{math.MaxInt64 - 1, 1}, math.MaxInt64, []int64{100, 0}},
		{[]int64{125, 375, 500}, 1000, []int64{13, 37, 50}},
	} {
		if nhan := phanTramDu100(c.phan, c.tong); !reflect.DeepEqual(nhan, c.muon) {
			t.Errorf("%v / %d: muốn %v, nhận %v", c.phan, c.tong, c.muon, nhan)
		}
	}
	for _, c := range []struct{ a, b, muon int64 }{{1, 200, 1}, {-1, 200, -1}, {149, 10000, 1}, {3000, 1000, 300}} {
		if nhan := phanTramGan(c.a, c.b); nhan != c.muon {
			t.Errorf("%d / %d: muốn %d, nhận %d", c.a, c.b, c.muon, nhan)
		}
	}
}

func TestI025_TienNguyenLieuTungThu(t *testing.T) {
	nen := soNguyenLieuNgay{ID: 1, Ten: "Gạo", ConDung: true, TungMua: true, SoNgayDung: 7, DungTrongCuaSo: "14", GiaTien: 100, GiaLuong: "3"}
	doi := func(f func(*soNguyenLieuNgay)) soNguyenLieuNgay { x := nen; f(&x); return x }
	for _, c := range []struct {
		ten   string
		so    soNguyenLieuNgay
		coLam bool
		luong *string
		nguon string
		tien  *int64
		thieu string
		coMat bool
	}{
		// 2 × 100 ÷ 3 = 66,67: giữ phân số tới cuối rồi mới tròn; làm tròn giá trước (33) thì ra 66.
		{"dự tính theo 7 ngày", nen, true, chu("2"), DuTinh, tq321So(67), "", true},
		{"ngày nghỉ không trừ số đoán", nen, false, nil, "", nil, "", false},
		{"ngày nghỉ mà có ghi thì vẫn trừ", doi(func(x *soNguyenLieuNgay) { x.DaDung = chu("1.5") }), false, chu("1.5"), DaGhi, tq321So(50), "", true},
		{"ghi 0 là 0, không lấy dự tính", doi(func(x *soNguyenLieuNgay) { x.DaDung = chu("0") }), true, chu("0"), DaGhi, tq321So(0), "", true},
		{"chưa có giá thì nêu tên", doi(func(x *soNguyenLieuNgay) { x.GiaLuong = "" }), true, chu("2"), DuTinh, nil, ThieuGia, true},
		{"có mua mà chưa từng ghi dùng", doi(func(x *soNguyenLieuNgay) { x.SoNgayDung = 0 }), true, nil, "", nil, ThieuLuong, true},
		{"chưa mua chưa dùng thì không có dòng", doi(func(x *soNguyenLieuNgay) { x.SoNgayDung = 0; x.TungMua = false }), true, nil, "", nil, "", false},
		{"đã ngừng thì không dự tính", doi(func(x *soNguyenLieuNgay) { x.ConDung = false }), true, nil, "", nil, "", false},
		{"nửa đồng tròn lên", doi(func(x *soNguyenLieuNgay) { x.DaDung = chu("0.5"); x.GiaTien = 1; x.GiaLuong = "1" }), true, chu("0.5"), DaGhi, tq321So(1), "", true},
		{"trung bình lẻ bày ba số thập phân", doi(func(x *soNguyenLieuNgay) { x.SoNgayDung = 3; x.DungTrongCuaSo = "10" }), true, chu("3.333"), DuTinh, tq321So(111), "", true},
		{"mua hôm nay mà chưa dùng vẫn có dòng", doi(func(x *soNguyenLieuNgay) { x.ConDung = false; x.TienMua = 40 }), false, nil, "", nil, "", true},
	} {
		t.Run(c.ten, func(t *testing.T) {
			x, co, err := tienMotThu(c.so, c.coLam)
			if err != nil || co != c.coMat {
				t.Fatalf("có dòng %v, lỗi %v", co, err)
			}
			if !co {
				return
			}
			var nguon, thieu string
			if x.UsedSource != nil {
				nguon = *x.UsedSource
			}
			if x.Missing != nil {
				thieu = *x.Missing
			}
			if !reflect.DeepEqual(x.UsedQuantity, c.luong) || nguon != c.nguon || !reflect.DeepEqual(x.CostVnd, c.tien) || thieu != c.thieu {
				t.Fatalf("lượng %v nguồn %q tiền %v thiếu %q", x.UsedQuantity, nguon, x.CostVnd, thieu)
			}
		})
	}
}

func chu(s string) *string { return &s }

func TestI054_LaiBangTienBanTruMoiKhoan(t *testing.T) {
	nl := func(tien *int64, nguon, thieu string) NguyenLieuNgay {
		x := NguyenLieuNgay{Name: "Gạo", CostVnd: tien}
		if nguon != "" {
			x.UsedSource = &nguon
		}
		if thieu != "" {
			x.Missing = &thieu
		}
		return x
	}
	cong := func(tien *int64, nguon string) tiencong.CongVaoLai {
		return tiencong.CongVaoLai{WorkerName: "Hoa", AmountVnd: tien, Source: nguon}
	}
	dayDu := DayProfit{
		Supplies: SuppliesCost{Items: []NguyenLieuNgay{nl(tq321So(300), DaGhi, "")}},
		Wages:    []tiencong.CongVaoLai{cong(tq321So(200), tiencong.TuSoNgay)},
		Other:    []KhoanNgay{{AmountVnd: 50}}, Bonuses: []ThuongNgay{{AmountVnd: 25}},
	}
	thang := khoanchi.TraThang{Items: []khoanchi.KhoanThang{{Name: "Điện", Status: khoanchi.DaGhiHoaDon, Day: tq321So(100)}}, DayTotal: tq321So(100)}
	kiem := func(t *testing.T, x DayProfit) {
		t.Helper()
		var chi int64
		for _, l := range x.Lines {
			if l.AmountVnd != nil {
				chi += *l.AmountVnd
			}
		}
		if x.ExpenseTotalVnd != chi || x.ProfitVnd != x.RevenueVnd-chi {
			t.Fatalf("bán %d, chi %d (cộng dòng %d), lãi %d", x.RevenueVnd, x.ExpenseTotalVnd, chi, x.ProfitVnd)
		}
	}
	tong := func(x DayProfit) (n int64) {
		for _, l := range x.Lines {
			if l.RevenuePercent != nil {
				n += *l.RevenuePercent
			}
		}
		return n + *x.ProfitPercent
	}

	du := dayDu
	du.RevenueVnd = 1000
	if err := du.tinh(thang); err != nil {
		t.Fatal(err)
	}
	kiem(t, du)
	if du.ProfitVnd != 325 || tong(du) != 100 || du.Status != DaChot || len(du.Lines) != 5 {
		t.Fatalf("đủ số: %+v", du)
	}

	lo := dayDu
	lo.RevenueVnd = 400
	if err := lo.tinh(thang); err != nil {
		t.Fatal(err)
	}
	kiem(t, lo)
	if lo.ProfitVnd != -275 || *lo.ProfitPercent != -69 || *lo.Lines[0].RevenuePercent != 75 {
		t.Fatalf("lỗ: %+v", lo)
	}

	for _, ban := range []int64{0, -10} {
		khong := dayDu
		khong.RevenueVnd = ban
		if err := khong.tinh(thang); err != nil {
			t.Fatal(err)
		}
		kiem(t, khong)
		if khong.ProfitPercent != nil || khong.Lines[0].RevenuePercent != nil {
			t.Fatalf("tiền bán %d không có phần trăm: %+v", ban, khong)
		}
	}

	thieu := DayProfit{RevenueVnd: 1000,
		Supplies: SuppliesCost{Items: []NguyenLieuNgay{nl(tq321So(300), DuTinh, ""), nl(nil, DuTinh, ThieuGia)}},
		Wages:    []tiencong.CongVaoLai{cong(nil, tiencong.ChuaTinhDuoc)},
	}
	if err := thieu.tinh(khoanchi.TraThang{Items: []khoanchi.KhoanThang{{Name: "Điện", Status: khoanchi.TamThangCu, Day: tq321So(10)}}, DayTotal: tq321So(10)}); err != nil {
		t.Fatal(err)
	}
	kiem(t, thieu)
	if thieu.Status != ConThieu || thieu.Lines[0].Status != ConThieu || !reflect.DeepEqual(thieu.Lines[0].MissingNames, []string{"Gạo"}) ||
		thieu.Lines[1].AmountVnd != nil || thieu.Lines[1].RevenuePercent != nil || !reflect.DeepEqual(thieu.Lines[1].MissingNames, []string{"Hoa"}) ||
		thieu.Lines[2].Status != TamTinh || thieu.Lines[3].Status != DaChot || tong(thieu) != 100 {
		t.Fatalf("thiếu số: %+v", thieu)
	}
	// Có bán mà không ai được tick công: tiền công là chưa ghi. Không bán, hay tuần đã có số tuần, thì 0 đồng là thật.
	for _, c := range []struct {
		ban    int64
		coTuan bool
		co     string
	}{{1000, false, ConThieu}, {0, false, DaChot}, {1000, true, DaChot}} {
		x := dayDu
		x.RevenueVnd, x.coTuan, x.Wages = c.ban, c.coTuan, nil
		if err := x.tinh(thang); err != nil {
			t.Fatal(err)
		}
		kiem(t, x)
		if x.Status != c.co || x.Lines[1].Status != c.co || (x.Lines[1].AmountVnd == nil) != (c.co == ConThieu) || len(x.Lines[1].MissingNames) != 0 {
			t.Fatalf("không ai tick, bán %d, có số tuần %v: %+v", c.ban, c.coTuan, x)
		}
	}
	// Khoản mua chưa ghi là thứ gì (T-570): không đổi đồng nào của lãi, chỉ làm dòng nguyên liệu và cả ngày thành tạm tính.
	chuaGan := dayDu
	chuaGan.RevenueVnd = 1000
	chuaGan.Supplies.Unassigned = []MuaChuaGan{{ExpenseID: 1, CategoryName: "Rau", AmountVnd: 500}}
	if err := chuaGan.tinh(thang); err != nil {
		t.Fatal(err)
	}
	kiem(t, chuaGan)
	if chuaGan.ProfitVnd != du.ProfitVnd || chuaGan.Lines[0].Status != TamTinh || len(chuaGan.Lines[0].MissingNames) != 0 || chuaGan.Status != TamTinh || chuaGan.Supplies.PurchasedTotalVnd != du.Supplies.PurchasedTotalVnd {
		t.Fatalf("khoản mua chưa gắn: %+v", chuaGan)
	}
	tran := DayProfit{Other: []KhoanNgay{{AmountVnd: math.MaxInt64}, {AmountVnd: 1}}}
	if err := tran.tinh(khoanchi.TraThang{}); err == nil {
		t.Fatal("tổng tràn int64 phải báo lỗi")
	}
}

// Ba tỷ lệ của nguyên liệu và thứ tự dòng: mỗi tỷ lệ có mẫu số riêng, thứ thiếu số không mang phần trăm.
func TestI054_PhanTramVaThuTuNguyenLieu(t *testing.T) {
	x := DayProfit{RevenueVnd: 1200, Supplies: SuppliesCost{PurchasedTotalVnd: 600, Items: []NguyenLieuNgay{
		{Name: "Hành", PurchasedVnd: 0},
		{Name: "Gạo", CostVnd: tq321So(100), PurchasedVnd: 100},
		{Name: "Thịt", CostVnd: tq321So(300), PurchasedVnd: 500},
	}}}
	xepTonTien(x.Supplies.Items)
	if err := x.tinh(khoanchi.TraThang{}); err != nil {
		t.Fatal(err)
	}
	muon := []struct {
		ten       string
		dung, mua *int64
	}{{"Thịt", tq321So(75), tq321So(83)}, {"Gạo", tq321So(25), tq321So(17)}, {"Hành", nil, nil}}
	for i, m := range muon {
		if n := x.Supplies.Items[i]; n.Name != m.ten || !reflect.DeepEqual(n.CostPercent, m.dung) || !reflect.DeepEqual(n.PurchasedPercent, m.mua) {
			t.Errorf("dòng %d: muốn %+v, nhận %+v", i, m, n)
		}
	}
	if x.Supplies.PurchasedRevenuePercent == nil || *x.Supplies.PurchasedRevenuePercent != 50 {
		t.Errorf("tiền mua trên tiền bán: %v", x.Supplies.PurchasedRevenuePercent)
	}
}
