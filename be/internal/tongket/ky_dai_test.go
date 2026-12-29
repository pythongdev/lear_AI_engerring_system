package tongket

// TKY-01 — ADR-186 điểm 1–4: khoảng của kỳ dài, nền so sánh và phép cộng từng ngày.

import (
	"context"
	"reflect"
	"testing"
)

func TestI014_KyDaiChuaNgayBatKyCatOHomNay(t *testing.T) {
	const homNay = "2028-03-16" // thứ Năm, năm nhuận
	for _, c := range []struct {
		period, date                     string
		from, to, end, truocTu, truocDen string
		days, truocDays                  int
	}{
		// Tuần này, tuần vắt qua hai tháng, tuần vắt qua hai năm.
		{"week", "2028-03-14", "2028-03-13", "2028-03-16", "2028-03-19", "2028-03-06", "2028-03-09", 4, 4},
		{"week", "2028-03-01", "2028-02-28", "2028-03-05", "2028-03-05", "2028-02-21", "2028-02-27", 7, 7},
		{"week", "2028-01-02", "2027-12-27", "2028-01-02", "2028-01-02", "2027-12-20", "2027-12-26", 7, 7},
		{"week", "2027-01-04", "2027-01-04", "2027-01-10", "2027-01-10", "2026-12-28", "2027-01-03", 7, 7},
		// Tháng này so cùng số ngày; tháng 2 cũ so 29 ngày đầu tháng 1; tháng 3 cắt ở cuối tháng 2.
		{"month", "2028-03-01", "2028-03-01", "2028-03-16", "2028-03-31", "2028-02-01", "2028-02-16", 16, 16},
		{"month", "2028-02-10", "2028-02-01", "2028-02-29", "2028-02-29", "2028-01-01", "2028-01-29", 29, 29},
		{"month", "2027-03-31", "2027-03-01", "2027-03-31", "2027-03-31", "2027-02-01", "2027-02-28", 31, 28},
		{"month", "2028-01-31", "2028-01-01", "2028-01-31", "2028-01-31", "2027-12-01", "2027-12-31", 31, 31},
		// Năm nay cắt ở hôm nay, năm cũ đủ, năm sau năm nhuận.
		{"year", "2028-01-01", "2028-01-01", "2028-03-16", "2028-12-31", "2027-01-01", "2027-03-17", 76, 76},
		{"year", "2027-07-07", "2027-01-01", "2027-12-31", "2027-12-31", "2026-01-01", "2026-12-31", 365, 365},
		{"year", "2024-07-07", "2024-01-01", "2024-12-31", "2024-12-31", "2023-01-01", "2023-12-31", 366, 365},
	} {
		got, err := khoangKyDai(c.period, c.date, homNay)
		if err != nil {
			t.Fatalf("%s %s: %v", c.period, c.date, err)
		}
		want := DauKy{Code: c.period, Date: c.date, Today: homNay, From: c.from, To: c.to, End: c.end, Days: c.days,
			PreviousFrom: c.truocTu, PreviousTo: c.truocDen, PreviousDays: c.truocDays}
		if got != want {
			t.Fatalf("%s %s:\ncó  %+v\ncần %+v", c.period, c.date, got, want)
		}
	}
	for _, c := range [][2]string{{"week", "2028-03-17"}, {"month", "2028-04-01"}, {"year", "2029-01-01"}, {"day", "2028-03-16"}, {"", "2028-03-16"},
		{"week", ""}, {"week", "2028-02-30"}, {"week", "2028-3-1"}, {"week", "0001-01-01"}} {
		if _, err := khoangKyDai(c[0], c[1], homNay); err == nil {
			t.Fatalf("%v phải bị từ chối", c)
		}
	}
}

func TestI014_DoiKyKhacSoNgayBanThiTinhTrenMoiNgay(t *testing.T) {
	so := func(tien, don int64, kenh ...int64) SoKyDai {
		x := SoKyDai{Revenue: KyRevenue{TotalVnd: tien}, OrderCount: don}
		for i, k := range kenh {
			x.ByChannel = append(x.ByChannel, KenhDoanhThu{GroupCode: []string{"table_session", "delivery"}[i], TotalVnd: k})
		}
		return x
	}
	doc := func(p *int64) any {
		if p == nil {
			return nil
		}
		return *p
	}
	for _, c := range []struct {
		ten                 string
		dau                 DauKy
		nay, truoc          SoKyDai
		nen                 string
		tien, don, ban, gia any
	}{
		{"cùng số ngày", DauKy{SaleDays: 5, PreviousSaleDays: 5, PreviousComparable: true}, so(110, 9, 110, 0), so(100, 12, 80, 20), SoTong, int64(10), int64(-25), int64(38), int64(-100)},
		{"nghỉ Tết: tổng giảm nhưng mỗi ngày tăng", DauKy{SaleDays: 2, PreviousSaleDays: 4, PreviousComparable: true}, so(60, 6, 60, 0), so(100, 12, 100, 0), SoMoiNgay, int64(20), int64(0), int64(20), nil},
		{"nửa phần trăm ra xa 0", DauKy{SaleDays: 1, PreviousSaleDays: 1, PreviousComparable: true}, so(995, 1, 1005, 0), so(1000, 1, 1000, 0), SoTong, int64(-1), int64(0), int64(1), nil},
		{"kỳ trước chưa đủ ngày", DauKy{SaleDays: 2, PreviousSaleDays: 2}, so(60, 6, 60, 0), so(100, 12, 100, 0), SoTong, nil, nil, nil, nil},
		{"kỳ này chưa bán ngày nào", DauKy{PreviousSaleDays: 2, PreviousComparable: true}, so(0, 0, 0, 0), so(100, 12, 100, 0), SoMoiNgay, nil, nil, nil, nil},
		{"kỳ trước hoàn nhiều hơn bán", DauKy{SaleDays: 2, PreviousSaleDays: 2, PreviousComparable: true}, so(60, 6, 60, 0), so(-5, 1, -5, 0), SoTong, nil, int64(500), nil, nil},
	} {
		got := doiKy(c.dau, c.nay, c.truoc)
		if got.Basis != c.nen || doc(got.RevenuePercent) != c.tien || doc(got.OrderPercent) != c.don ||
			doc(got.ByChannel[0].ChangePercent) != c.ban || doc(got.ByChannel[1].ChangePercent) != c.gia {
			t.Fatalf("%s: %s %v %v %v %v", c.ten, got.Basis, doc(got.RevenuePercent), doc(got.OrderPercent), doc(got.ByChannel[0].ChangePercent), doc(got.ByChannel[1].ChangePercent))
		}
	}
	for _, c := range []struct {
		tu, mau int64
		kq      any
	}{{7, 2, int64(4)}, {-7, 2, int64(-4)}, {1, 3, int64(0)}, {5, 0, nil}} {
		if got := doc(ChiaTron(c.tu, c.mau)); got != c.kq {
			t.Fatalf("%d ÷ %d: %v", c.tu, c.mau, got)
		}
	}
}

func TestI014_TungNgayCungPhepVoiMotNgay(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	repo := newRepository(tx)
	// 1/4 và 2/4 có trả lại tiền trả trước: không phải hoàn của hoá đơn nên không trừ.
	for _, k := range [][2]string{{"2186-01-01", "2186-01-03"}, {"2186-02-01", "2186-03-10"}, {"2186-04-01", "2186-04-02"}} {
		ngay, err := repo.docTungNgay(context.Background(), k[0], k[1])
		if err != nil {
			t.Fatal(err)
		}
		n, err := soNgay(k[0], k[1])
		if err != nil || len(ngay) != n || ngay[0].SaleDate != k[0] || ngay[n-1].SaleDate != k[1] {
			t.Fatalf("%v: cần đủ %d ngày, có %d (%v)", k, n, len(ngay), err)
		}
		var tong, don int64
		for _, x := range ngay {
			mot := readKhoang(t, repo, x.SaleDate, x.SaleDate)
			if x.TotalVnd != mot.Revenue.TotalVnd || x.OrderCount != mot.OrderCount || x.WeatherCodes != nil {
				t.Fatalf("%s: %+v khác %+v", x.SaleDate, x, mot)
			}
			tong, don = tong+x.TotalVnd, don+x.OrderCount
		}
		ca := readKhoang(t, repo, k[0], k[1])
		if tong != ca.Revenue.TotalVnd || don != ca.OrderCount {
			t.Fatalf("%v: cộng ngày %d/%d, cả khoảng %d/%d", k, tong, don, ca.Revenue.TotalVnd, ca.OrderCount)
		}
	}
	runFixture(t, tx, `INSERT INTO weather_day(sale_date,rainy,strong_wind) VALUES('2186-01-01',true,true); INSERT INTO weather_day(sale_date) VALUES('2186-01-02')`)
	ngay, err := repo.docTungNgay(context.Background(), "2186-01-01", "2186-01-03")
	if err != nil || !reflect.DeepEqual(ngay[0].WeatherCodes, []string{"mua", "gio_to"}) || ngay[1].WeatherCodes == nil || len(ngay[1].WeatherCodes) != 0 || ngay[2].WeatherCodes != nil {
		t.Fatalf("thời tiết: %+v %v", ngay, err)
	}
}

func TestQC14_KhongNhacNgayTruocKhiDungMay(t *testing.T) {
	dau, sau := "2026-12-10", "2026-12-30"
	for _, c := range []struct {
		dau  *string
		want string
	}{{nil, "2026-12-29"}, {&dau, "2026-12-10"}, {&sau, "2026-12-29"}} {
		if got := dauNhac(c.dau, "2026-12-29"); got != c.want {
			t.Errorf("nhắc từ %s, cần %s", got, c.want)
		}
	}
}
