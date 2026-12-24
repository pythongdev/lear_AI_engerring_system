// TQ3-07: purchase_total — tổng tiền mua theo gợi ý, cộng ở backend. Claude viết trước code.
package tongket

import (
	"math"
	"testing"
)

func TestI025_TongMuaTheoGoiY(t *testing.T) {
	thu := func(luong string, tien int64) NguyenLieuKy {
		out := NguyenLieuKy{}
		if luong != "" {
			out.SuggestedQuantity = &luong
		}
		if tien >= 0 {
			out.EstimatedCostVnd = &tien
		}
		return out
	}
	for _, tc := range []struct {
		ten  string
		vao  []NguyenLieuKy
		muon TongMua
	}{
		{"không có thứ nào", nil, TongMua{}},
		{"mọi thứ đã đủ", []NguyenLieuKy{thu("0", 0), thu("0", -1)}, TongMua{}},
		{"đủ giá, thiếu giá, đã đủ, chưa tính được",
			[]NguyenLieuKy{thu("7.5", 1133), thu("0.1", 9), thu("2.8", -1), thu("0", 0), thu("0", -1), thu("", -1), thu("", -1)},
			TongMua{ItemCount: 3, TotalVnd: 1142, UnpricedCount: 1, UncomputedCount: 2}},
		{"chỉ thứ chưa có giá", []NguyenLieuKy{thu("3", -1)}, TongMua{ItemCount: 1, UnpricedCount: 1}},
	} {
		got, err := tongMua(tc.vao)
		if err != nil || got != tc.muon {
			t.Errorf("%s: %+v, %v; muốn %+v", tc.ten, got, err, tc.muon)
		}
	}
	if _, err := tongMua([]NguyenLieuKy{thu("1", math.MaxInt64), thu("1", 1)}); err == nil {
		t.Error("tổng tràn int64 phải báo lỗi, không trả số âm")
	}
}
