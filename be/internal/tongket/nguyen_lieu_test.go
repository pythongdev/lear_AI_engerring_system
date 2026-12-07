package tongket

import (
	"math"
	"testing"

	"banhcuon/be/internal/nguyenlieu"
)

func TestI025_GoiYMuaChinhXacVaLoi(t *testing.T) {
	if macDinhSoNgayMuonDu != nguyenlieu.SoNgayMuonDuMacDinh {
		t.Fatal("mặc định phải dùng hằng của nguyenlieu")
	}
	for _, tc := range []struct {
		name, balance, used string
		days, target        int32
		price               *int64
		qty                 string
		cost                *int64
	}{
		{"rất sát trên một phần mười", "0", "0.100000000000000000001", 1, 1, nil, "0.2", nil},
		{"đúng một phần mười", "0", "0.1", 1, 1, i64(4), "0.1", i64(0)},
		{"tiền đúng nửa đồng", "0", "0.1", 1, 1, i64(5), "0.1", i64(1)},
		{"lớn hơn miền nguyên chính xác của số thực", "9007199254740992", "9007199254740993", 1, 1, i64(1), "1", i64(1)},
		{"nhân trung gian vượt int64", "0", "1", 1, 1, i64(math.MaxInt64), "1", i64(math.MaxInt64)},
	} {
		t.Run(tc.name, func(t *testing.T) {
			qty, cost, err := goiYMua(tc.balance, tc.used, tc.days, tc.target, tc.price)
			if err != nil || qty == nil || *qty != tc.qty || !eqI(cost, tc.cost) {
				t.Fatalf("có lượng %v, tiền %v, lỗi %v; cần %s, %v", deref(qty), derefI(cost), err, tc.qty, derefI(tc.cost))
			}
		})
	}
	for _, tc := range []struct{ balance, used string }{{"x", "0"}, {"0", "x"}, {"0", "1/0"}, {"NaN", "1"}} {
		if _, _, err := goiYMua(tc.balance, tc.used, 0, 3, nil); err == nil {
			t.Fatalf("chuỗi không đọc được phải báo lỗi kể cả chưa có ngày dùng: %+v", tc)
		}
	}
	if _, _, err := goiYMua("0", "2", 1, 1, i64(math.MaxInt64)); err == nil {
		t.Fatal("tiền vượt int64 phải báo lỗi, không trả số bị tràn")
	}
}
