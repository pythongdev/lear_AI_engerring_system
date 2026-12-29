package tongquan

import (
	_ "embed"
	"sort"
	"testing"
	"time"
)

// VDB-07 A6: một buổi đông. Test in thời gian đọc bảng để so trước và sau; không đặt ngưỡng vì máy chạy test nhanh chậm khác nhau.

//go:embed testdata/mot_buoi_dong.sql
var motBuoiDong string

func TestI019_BangVanHanhBuoiDong(t *testing.T) {
	ctx, tx, _, b, _, _ := bangFixture(t)
	if _, err := tx.Exec(ctx, motBuoiDong); err != nil {
		t.Fatal(err)
	}
	var lan []time.Duration
	var bang BangVanHanh
	for range 11 {
		tu := time.Now()
		var err error
		if bang, err = docBang(ctx, tx, b.SaleDate); err != nil {
			t.Fatal(err)
		}
		lan = append(lan, time.Since(tu))
	}
	sort.Slice(lan, func(i, j int) bool { return lan[i] < lan[j] })
	t.Logf("đọc bảng 15 bàn × 4 lượt: giữa %v, nhanh nhất %v, chậm nhất %v", lan[5], lan[0], lan[10])
	if n := len(bang.Sessions); n < 15 {
		t.Fatalf("muốn ít nhất 15 phiên, có %d", n)
	}
	kiemLuotCongRaPhien(t, bang)
}
