package tongket

import (
	"math"
	"reflect"
	"testing"
)

func TestQC14_DeXuatKhongTranVaSoHuuTiChinhXac(t *testing.T) {
	for _, tc := range []struct {
		name string
		nay  int64
		bat  bool
	}{
		{"giam_het", 0, true},
		{"chi_giam_mot_dong", math.MaxInt64 - 1, false},
		{"hoan_am", math.MinInt64, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			cur := KySo{Revenue: KyRevenue{TotalVnd: tc.nay}, ByChannel: []KenhDoanhThu{{GroupCode: "delivery", TotalVnd: tc.nay}}}
			prev := KySo{Revenue: KyRevenue{TotalVnd: math.MaxInt64}, ByChannel: []KenhDoanhThu{{GroupCode: "delivery", TotalVnd: math.MaxInt64}}}
			got, err := deXuat(KyTongKet{}, cur, prev, nil, nil, nil)
			if err != nil {
				t.Fatal(err)
			}
			if tc.bat {
				if len(got) != 2 || got[0].RuleCode != "R1" || got[1].RuleCode != "R2" || !reflect.DeepEqual(got[1].Params.GroupCodes, []string{"delivery"}) {
					t.Fatalf("cần R1 và R2: %+v", got)
				}
			} else if got == nil || len(got) != 0 {
				t.Fatalf("giảm một đồng chưa tới ngưỡng: %+v", got)
			}
		})
	}
	duoi := "2.999999999999999999999999999999"
	tren := "3.000000000000000000000000000001"
	supply := []NguyenLieuKy{{SupplyItemID: 1, TargetDays: 3}, {SupplyItemID: 2, TargetDays: 3}}
	supply[0].UsageEstimate.DaysLeft = &duoi
	supply[1].UsageEstimate.DaysLeft = &tren
	got, err := deXuat(KyTongKet{}, KySo{}, KySo{}, supply, nil, nil)
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 1 || got[0].RuleCode != "R3" || !reflect.DeepEqual(got[0].Params.SupplyItemIDs, []int64{1}) {
		t.Fatalf("chỉ thứ còn dưới 3 ngày bật R3: %+v", got)
	}
}
