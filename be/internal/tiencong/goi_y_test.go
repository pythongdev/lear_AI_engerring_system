// Phép tính tiền công gợi ý của một người trong một ngày (TQ3-19, ADR-182 điểm 4). Claude viết TRƯỚC khi có hàm tinhCong.
package tiencong

import (
	"reflect"
	"testing"
	"time"
)

func TestI053_TinhCongGoiYTuGioLam(t *testing.T) {
	gio := func(hhmm string) *time.Time {
		if hhmm == "" {
			return nil
		}
		m, err := time.Parse(time.RFC3339, "2026-12-15T"+hhmm+":00+07:00")
		if err != nil {
			t.Fatal(err)
		}
		return &m
	}
	so := func(n int64) *int64 { return &n }
	for _, c := range []struct {
		ten                    string
		coO                    bool
		henDen, den, henVe, ve string
		muc                    *int64
		phut, lamThem, goiY    *int64
		tamTinh                bool
		thieu                  []string
	}{
		{"đúng giờ", true, "05:30", "05:30", "11:00", "11:00", so(30000), so(330), so(0), so(165000), false, []string{}},
		{"đến sớm tính từ giờ thực đến", true, "05:30", "05:20", "11:00", "11:00", so(30000), so(340), so(0), so(170000), false, []string{}},
		{"đến muộn thì ít phút hơn", true, "05:30", "06:00", "11:00", "11:00", so(30000), so(300), so(0), so(150000), false, []string{}},
		{"làm thêm cùng mức, nằm sẵn trong số", true, "05:30", "05:30", "11:00", "11:45", so(30000), so(375), so(45), so(187500), false, []string{}},
		{"về sớm không có làm thêm âm", true, "05:30", "05:30", "11:00", "10:00", so(30000), so(270), so(0), so(135000), false, []string{}},
		{"chưa về thì tạm tính tới giờ hẹn", true, "05:30", "05:30", "11:00", "", so(30000), so(330), nil, so(165000), true, []string{}},
		{"đến sau cả giờ hẹn về, chưa ghi giờ về", true, "05:30", "11:10", "11:00", "", so(30000), nil, nil, nil, false, []string{"left_at"}},
		{"đến sau cả giờ hẹn về, đã về", true, "05:30", "11:10", "11:00", "12:10", so(30000), so(60), so(60), so(30000), false, []string{}},
		{"không có tin hẹn", true, "", "05:30", "", "11:00", so(30000), so(330), nil, so(165000), false, []string{}},
		{"thiếu cả hai giờ về", true, "05:30", "05:30", "", "", so(30000), nil, nil, nil, false, []string{"left_at"}},
		{"thiếu giờ đến", true, "05:30", "", "11:00", "11:00", so(30000), nil, nil, nil, false, []string{"arrived_at"}},
		{"thiếu mức vẫn có số phút", true, "05:30", "05:30", "11:00", "11:00", nil, so(330), so(0), nil, false, []string{"hourly_rate"}},
		{"thiếu cả ba", true, "", "", "", "", nil, nil, nil, nil, false, []string{"arrived_at", "left_at", "hourly_rate"}},
		{"có tin mà chưa tick công", false, "05:30", "", "11:00", "", so(30000), nil, nil, nil, false, []string{"attendance_day"}},
		// 1 phút × 30 đồng/giờ = 0,5 đồng: nửa lên. 1 phút × 29 = 0,48: xuống 0. 100 phút × 25001 = 41668,33: xuống.
		{"nửa đồng làm tròn lên", true, "", "05:30", "", "05:31", so(30), so(1), nil, so(1), false, []string{}},
		{"dưới nửa đồng làm tròn xuống", true, "", "05:30", "", "05:31", so(29), so(1), nil, so(0), false, []string{}},
		{"số lẻ", true, "", "05:30", "", "07:10", so(25001), so(100), nil, so(41668), false, []string{}},
	} {
		t.Run(c.ten, func(t *testing.T) {
			x := tinhCong(c.coO, gio(c.den), gio(c.henVe), gio(c.ve), c.muc)
			muon := ketQuaCong{Phut: c.phut, LamThem: c.lamThem, GoiY: c.goiY, TamTinh: c.tamTinh, Thieu: c.thieu}
			if !reflect.DeepEqual(x, muon) {
				t.Fatalf("muốn %s, nhận %s", moTa(muon), moTa(x))
			}
		})
	}
}

func moTa(k ketQuaCong) string {
	s := func(p *int64) string {
		if p == nil {
			return "null"
		}
		return time.Duration(*p).String()
	}
	return "phút=" + s(k.Phut) + " thêm=" + s(k.LamThem) + " gợi ý=" + s(k.GoiY)
}
