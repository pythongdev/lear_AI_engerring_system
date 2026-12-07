package tongket

import (
	"fmt"
	"math/big"
)

// ADR-149 điểm 9: giảm ít nhất 1/10 tổng hoặc 1/5 doanh thu nhóm.
const (
	mauSoNguongGiamTong int64 = 10
	mauSoNguongGiamKenh int64 = 5
)

// NgayNguoiLam vừa là đầu vào của R4 · R5 vừa là dòng `staffing_days` của phản hồi (ADR-149 Sửa đổi 2026-12-04): một
// nguồn nên bảng FE bày và luật không lệch nhau. Không đặt / chưa khai ⇒ null, không phải 0.
type NgayNguoiLam struct {
	SaleDate        string `json:"sale_date"`
	MinimumWorkers  *int32 `json:"minimum_workers"`
	DeclaredWorkers *int32 `json:"declared_workers"`
}

type DeXuat struct {
	RuleCode string       `json:"rule_code"`
	Params   DeXuatParams `json:"params"`
}

type DeXuatParams struct {
	GroupCodes    []string `json:"group_codes"`
	SupplyItemIDs []int64  `json:"supply_item_ids"`
	Dates         []string `json:"dates"`
}

// giamToiNguong dùng số nguyên lớn để cả phép trừ lẫn nhân không tràn int64.
func giamToiNguong(nay, truoc, mauSo int64) bool {
	if truoc <= 0 {
		return false
	}
	giam := new(big.Int).Sub(big.NewInt(truoc), big.NewInt(nay))
	giam.Mul(giam, big.NewInt(mauSo))
	return giam.Cmp(big.NewInt(truoc)) >= 0
}

// deXuat chỉ tính gợi ý từ số đã đọc; câu chữ do FE ghép, chủ quán quyết.
func deXuat(ky KyTongKet, cur, prev KySo, supply []NguyenLieuKy, ngay []NgayNguoiLam, unreconciled []string) ([]DeXuat, error) {
	luat := make([]DeXuat, 6)
	for i := range luat {
		luat[i] = DeXuat{
			RuleCode: fmt.Sprintf("R%d", i+1),
			Params:   DeXuatParams{GroupCodes: []string{}, SupplyItemIDs: []int64{}, Dates: []string{}},
		}
	}
	truocTheoKenh := make(map[string]int64, len(prev.ByChannel))
	for _, kenh := range prev.ByChannel {
		truocTheoKenh[kenh.GroupCode] = kenh.TotalVnd
	}
	for _, kenh := range cur.ByChannel {
		if giamToiNguong(kenh.TotalVnd, truocTheoKenh[kenh.GroupCode], mauSoNguongGiamKenh) {
			luat[1].Params.GroupCodes = append(luat[1].Params.GroupCodes, kenh.GroupCode)
		}
	}
	for _, thu := range supply {
		if thu.UsageEstimate.DaysLeft == nil {
			continue
		}
		con, ok := new(big.Rat).SetString(*thu.UsageEstimate.DaysLeft)
		if !ok {
			return nil, fmt.Errorf("days_left không hợp lệ của nguyên liệu %d: %q", thu.SupplyItemID, *thu.UsageEstimate.DaysLeft)
		}
		if con.Cmp(big.NewRat(int64(thu.TargetDays), 1)) < 0 {
			luat[2].Params.SupplyItemIDs = append(luat[2].Params.SupplyItemIDs, thu.SupplyItemID)
		}
	}
	for _, n := range ngay {
		if n.MinimumWorkers == nil {
			luat[4].Params.Dates = append(luat[4].Params.Dates, n.SaleDate)
		} else if n.DeclaredWorkers != nil && *n.DeclaredWorkers < *n.MinimumWorkers {
			luat[3].Params.Dates = append(luat[3].Params.Dates, n.SaleDate)
		}
	}
	for _, date := range unreconciled {
		// Các ngày đã chuẩn hoá YYYY-MM-DD; To là hôm nay theo múi giờ quán.
		if date < ky.To {
			luat[5].Params.Dates = append(luat[5].Params.Dates, date)
		}
	}
	out := make([]DeXuat, 0, len(luat))
	for i, l := range luat {
		bat := len(l.Params.GroupCodes)+len(l.Params.SupplyItemIDs)+len(l.Params.Dates) > 0
		if i == 0 {
			bat = giamToiNguong(cur.Revenue.TotalVnd, prev.Revenue.TotalVnd, mauSoNguongGiamTong)
		}
		if bat {
			out = append(out, l)
		}
	}
	return out, nil
}
