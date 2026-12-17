package nhipngay

import (
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/nhipngay/internal/sqlcgen"
)

func TestQC14_TinhNhipNgayDuLieuMau(t *testing.T) {
	d, _ := time.Parse("2006-01-02", "2186-06-01")
	readAt := time.Date(2026, 12, 17, 7, 0, 0, 0, shopLoc)

	moi := map[int][]int64{
		28: {1, 0, 3, 4, 3, 2, 0, 1, 0, 0},
		21: {1, 0, 3, 4, 3, 3, 0, 1, 0, 0},
		14: {0, 0, 2, 4, 5, 2, 0, 0, 1, 0},
		7:  {0, 2, 2, 4, 2, 2, 0, 0, 0, 0},
	}
	var rows []sqlcgen.DocNhipNgayRow
	for lui, cot := range moi {
		ng := d.AddDate(0, 0, -lui).Format("2006-01-02")
		for i, n := range cot {
			if n > 0 {
				rows = append(rows, sqlcgen.DocNhipNgayRow{Ngay: ng, OGio: int32(i), SoDon: n})
			}
		}
	}

	got := tinhNhipNgay(d, rows, readAt)
	if got.SaleDate != "2186-06-01" {
		t.Fatalf("sale_date = %q", got.SaleDate)
	}
	wantSamples := []string{"2186-05-04", "2186-05-11", "2186-05-18", "2186-05-25"}
	if !reflect.DeepEqual(got.SampleDates, wantSamples) {
		t.Fatalf("sample_dates = %v, want %v", got.SampleDates, wantSamples)
	}
	if got.DaysCounted != 4 {
		t.Fatalf("days_counted = %d, want 4", got.DaysCounted)
	}
	wantCounts := []int64{2, 2, 10, 16, 13, 9, 0, 2, 1, 0}
	wantAvgs := []string{"0.5", "0.5", "2.5", "4.0", "3.3", "2.3", "0.0", "0.5", "0.3", "0.0"}
	for i, s := range got.Slots {
		if s.OrderCount != wantCounts[i] {
			t.Fatalf("slot %d count = %d, want %d", i, s.OrderCount, wantCounts[i])
		}
		if s.AverageOrders == nil || *s.AverageOrders != wantAvgs[i] {
			t.Fatalf("slot %d avg = %v, want %s", i, s.AverageOrders, wantAvgs[i])
		}
	}
	if got.PeakFrom == nil || *got.PeakFrom != "07:30" || got.PeakTo == nil || *got.PeakTo != "08:30" {
		t.Fatalf("peak = %v - %v, want 07:30 - 08:30", got.PeakFrom, got.PeakTo)
	}
	if got.QuietFrom == nil || *got.QuietFrom != "09:00" {
		t.Fatalf("quiet_from = %v, want 09:00", got.QuietFrom)
	}
}

func TestQC14_TinhNhipNgayRongVaBien(t *testing.T) {
	d, _ := time.Parse("2006-01-02", "2187-03-01")
	readAt := time.Date(2026, 12, 17, 7, 0, 0, 0, shopLoc)

	// Không có ngày nào bán
	rong := tinhNhipNgay(d, nil, readAt)
	if rong.DaysCounted != 0 || rong.PeakFrom != nil || rong.PeakTo != nil || rong.QuietFrom != nil {
		t.Fatalf("rỗng sai: %+v", rong)
	}
	for i, s := range rong.Slots {
		if s.OrderCount != 0 || s.AverageOrders != nil {
			t.Fatalf("slot %d rỗng sai: %+v", i, s)
		}
	}

	// Hai đỉnh bằng nhau M=5 tách bởi ô 3 (< 80% của 5 = 4); sau đỉnh đầu là ô 3 (> 50% của 5 = 2.5) rồi ô 2 (<= 2.5)
	rows := []sqlcgen.DocNhipNgayRow{
		{Ngay: "2187-02-22", OGio: 0, SoDon: 4}, // 80% M -> vào khoảng đông
		{Ngay: "2187-02-22", OGio: 1, SoDon: 5}, // đỉnh đầu
		{Ngay: "2187-02-22", OGio: 2, SoDon: 3}, // 60% M -> ngắt khoảng đông, chưa vắng
		{Ngay: "2187-02-22", OGio: 3, SoDon: 5}, // đỉnh thứ hai, không kéo sang
		{Ngay: "2187-02-22", OGio: 4, SoDon: 2}, // 40% M <= 50% M -> vắng từ 08:00
	}
	haiDinh := tinhNhipNgay(d, rows, readAt)
	if *haiDinh.PeakFrom != "06:00" || *haiDinh.PeakTo != "07:00" {
		t.Fatalf("hai đỉnh: peak = %s - %s, want 06:00 - 07:00", *haiDinh.PeakFrom, *haiDinh.PeakTo)
	}
	if haiDinh.QuietFrom == nil || *haiDinh.QuietFrom != "08:00" {
		t.Fatalf("hai đỉnh: quiet = %v, want 08:00", haiDinh.QuietFrom)
	}

	// Đỉnh ở ô cuối 10:30 => peak_to = "11:00", quiet_from = nil
	rowsCuoi := []sqlcgen.DocNhipNgayRow{
		{Ngay: "2187-02-22", OGio: 9, SoDon: 3},
		{Ngay: "2187-02-15", OGio: 9, SoDon: 1},
		{Ngay: "2187-02-08", OGio: 9, SoDon: 1},
	}
	cuoi := tinhNhipNgay(d, rowsCuoi, readAt)
	if *cuoi.PeakFrom != "10:30" || *cuoi.PeakTo != "11:00" || cuoi.QuietFrom != nil {
		t.Fatalf("đỉnh cuối: peak=%v-%v quiet=%v", cuoi.PeakFrom, cuoi.PeakTo, cuoi.QuietFrom)
	}
	// 5 / 3 = 1.666... -> "1.7"
	if *cuoi.Slots[9].AverageOrders != "1.7" {
		t.Fatalf("5/3 = %s, want 1.7", *cuoi.Slots[9].AverageOrders)
	}
}

func TestQC14_NgaySaiHinh(t *testing.T) {
	if p, err := ngay(""); err != nil || p != nil {
		t.Fatalf("empty: %v, %v", p, err)
	}
	if p, err := ngay("2186-06-01"); err != nil || p == nil || p.Format("2006-01-02") != "2186-06-01" {
		t.Fatalf("valid: %v, %v", p, err)
	}
	for _, bad := range []string{"2186-13-01", "hom-nay", "2186-6-1", "2186-02-30", "0000-01-01"} {
		if _, err := ngay(bad); err == nil {
			t.Fatalf("expected error for %q", bad)
		}
	}
}
