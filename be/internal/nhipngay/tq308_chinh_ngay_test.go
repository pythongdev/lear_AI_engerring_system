// TQ3-08: số đơn của chính ngày được hỏi theo nửa giờ (ADR-165 Sửa đổi 2026-12-24). Claude viết trước code.
package nhipngay_test

import (
	"context"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// luc đặt mốc đọc của cửa, giờ Việt Nam.
func luc(t *testing.T, moc string) {
	t.Helper()
	m, err := time.Parse("2006-01-02 15:04:05Z07", moc+"+07")
	if err != nil {
		t.Fatal(err)
	}
	cu := ngayban.DongHo
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return m, nil }
	t.Cleanup(func() { ngayban.DongHo = cu })
}

// chinhNgay đọc mười ô day_orders; ô null là −1.
func (k khung) chinhNgay(t *testing.T, d string) (traVe, []int64) {
	t.Helper()
	r, _, _ := k.nhip(t, d)
	var out []int64
	for _, x := range r.body["slots"].([]any) {
		v, co := x.(map[string]any)["day_orders"]
		if !co {
			t.Fatalf("ô thiếu day_orders: %s", r.raw)
		}
		if v == nil {
			out = append(out, -1)
		} else {
			out = append(out, int64(v.(float64)))
		}
	}
	for _, truong := range []string{"day_peak_from", "day_peak_to", "day_quiet_from"} {
		if _, co := r.body[truong]; !co {
			t.Fatalf("thiếu %s: %s", truong, r.raw)
		}
	}
	return r, out
}

func TestQC14_NhipNgayDonCuaChinhNgay(t *testing.T) {
	k := dung(t)
	const d = "2188-06-07"
	k.don(t, ngay(d, 7), "07:10:00", mangDi, 2) // mức thường, không lẫn sang chính ngày
	k.don(t, d, "06:29:59", mangDi, 1)
	k.don(t, d, "06:30:00", mangDi, 2) // mốc đúng 06:30 thuộc ô 06:30
	k.don(t, d, "07:10:00", dangAn, 3) // bàn chưa thu tiền vẫn đếm
	k.don(t, d, "07:15:00", taiBan, 1)
	k.don(t, d, "07:20:00", chuaThu, 1)
	k.don(t, d, "07:20:00", choDuyet, 4) // không đếm
	k.don(t, d, "07:25:00", daHuy, 5)    // không đếm
	k.don(t, d, "05:59:59", mangDi, 6)   // ngoài giờ bán
	k.don(t, d, "08:05:00", chuaThu, 1)

	luc(t, d+" 08:10:00")
	r, so := k.chinhNgay(t, d)
	if want := []int64{1, 2, 5, 0, 1, -1, -1, -1, -1, -1}; !reflect.DeepEqual(so, want) {
		t.Fatalf("08:10: %v, cần %v", so, want)
	}
	if r.body["day_peak_from"] != nil || r.body["day_peak_to"] != nil || r.body["day_quiet_from"] != nil {
		t.Fatalf("chưa hết giờ bán thì chưa có giờ đông của ngày: %s", r.raw)
	}
	if r.body["peak_from"] != "07:00" || r.body["days_counted"] != float64(1) {
		t.Fatalf("mức thường đổi: %s", r.raw)
	}

	// Ô bắt đầu đúng lúc đọc đã là 0, không phải null.
	luc(t, d+" 08:30:00")
	if _, so = k.chinhNgay(t, d); so[5] != 0 || so[6] != -1 {
		t.Fatalf("ô vừa bắt đầu phải là 0: %v", so)
	}
	luc(t, d+" 05:59:59")
	if _, so = k.chinhNgay(t, d); so[0] != -1 {
		t.Fatalf("trước giờ bán mọi ô null: %v", so)
	}
	luc(t, d+" 10:59:59")
	if r, _ = k.chinhNgay(t, d); r.body["day_peak_from"] != nil {
		t.Fatalf("10:59:59 chưa hết giờ bán: %s", r.raw)
	}

	k.don(t, d, "11:00:00", mangDi, 9) // đúng 11:00 không vào ô nào
	luc(t, d+" 11:00:00")
	r, so = k.chinhNgay(t, d)
	if want := []int64{1, 2, 5, 0, 1, 0, 0, 0, 0, 0}; !reflect.DeepEqual(so, want) {
		t.Fatalf("11:00: %v, cần %v", so, want)
	}
	// M = 5 ở 07:00; 06:30 có 2 < 4; ô đầu sau đó ≤ 2,5 là 07:30.
	if r.body["day_peak_from"] != "07:00" || r.body["day_peak_to"] != "07:30" || r.body["day_quiet_from"] != "07:30" {
		t.Fatalf("giờ đông, vắng của ngày: %s", r.raw)
	}

	// Hỏi ngày mai: mọi ô null. Hỏi ngày đã qua không có đơn: mọi ô 0, không có giờ đông.
	if _, so = k.chinhNgay(t, ngay(d, -1)); !reflect.DeepEqual(so, []int64{-1, -1, -1, -1, -1, -1, -1, -1, -1, -1}) {
		t.Fatalf("ngày mai: %v", so)
	}
	if r, so = k.chinhNgay(t, ngay(d, 1)); !reflect.DeepEqual(so, make([]int64, 10)) || r.body["day_peak_from"] != nil || r.body["day_quiet_from"] != nil {
		t.Fatalf("ngày đã qua, không đơn: %s", r.raw)
	}
}
