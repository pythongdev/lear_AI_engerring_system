package tongket

import (
	"fmt"
	"math"
	"math/big"

	"banhcuon/be/internal/nguyenlieu"
)

const macDinhSoNgayMuonDu = nguyenlieu.SoNgayMuonDuMacDinh

type NguyenLieuKy struct {
	SupplyItemID        int64              `json:"supply_item_id"`
	Name                string             `json:"name"`
	PurchaseUnit        *string            `json:"purchase_unit"`
	PurchasedInPeriod   string             `json:"purchased_in_period"`
	UsedInPeriod        string             `json:"used_in_period"`
	Balance             string             `json:"balance"`
	CheckReminder       bool               `json:"check_reminder"`
	UsageEstimate       nguyenlieu.UocTinh `json:"usage_estimate"`
	TargetDays          int32              `json:"target_days"`
	TargetDaysIsDefault bool               `json:"target_days_is_default"`
	SuggestedQuantity   *string            `json:"suggested_quantity"`
	UnitPriceVnd        *int64             `json:"unit_price_vnd"`
	EstimatedCostVnd    *int64             `json:"estimated_cost_vnd"`
}

// goiYMua tính lúc đọc, không cất; đây là gợi ý, chủ quán quyết (ADR-149 điểm 8).
func goiYMua(balance, usedInWindow string, usageDays, targetDays int32, unitPriceVnd *int64) (qty *string, cost *int64, err error) {
	con, ok := new(big.Rat).SetString(balance)
	if !ok {
		return nil, nil, fmt.Errorf("số còn không hợp lệ: %q", balance)
	}
	dung, ok := new(big.Rat).SetString(usedInWindow)
	if !ok {
		return nil, nil, fmt.Errorf("số đã dùng không hợp lệ: %q", usedInWindow)
	}
	if usageDays == 0 || dung.Sign() == 0 {
		return nil, nil, nil
	}
	if con.Sign() < 0 {
		con.SetInt64(0)
	}
	luong := new(big.Rat).Quo(dung, big.NewRat(int64(usageDays), 1))
	luong.Mul(luong, big.NewRat(int64(targetDays), 1)).Sub(luong, con)
	if luong.Sign() < 0 {
		luong.SetInt64(0)
	}
	// Lấy số phần mười nguyên, tăng một khi còn dư: làm tròn lên chính xác.
	luong.Mul(luong, big.NewRat(10, 1))
	phanMuoi, du := new(big.Int), new(big.Int)
	phanMuoi.QuoRem(luong.Num(), luong.Denom(), du)
	if du.Sign() > 0 {
		phanMuoi.Add(phanMuoi, big.NewInt(1))
	}
	nguyen, le := new(big.Int), new(big.Int)
	nguyen.QuoRem(phanMuoi, big.NewInt(10), le)
	chuoi := nguyen.String()
	if le.Sign() != 0 {
		chuoi += "." + le.String()
	}
	if unitPriceVnd == nil {
		return &chuoi, nil, nil
	}
	// Tiền dùng lượng đã làm tròn; nhân bằng big.Int trước khi chia để không tràn.
	tien := new(big.Int).Mul(phanMuoi, big.NewInt(*unitPriceVnd))
	tien.QuoRem(tien, big.NewInt(10), du)
	if du.Cmp(big.NewInt(5)) >= 0 {
		tien.Add(tien, big.NewInt(1))
	}
	if !tien.IsInt64() {
		return nil, nil, fmt.Errorf("tiền gợi ý vượt giới hạn int64")
	}
	vnd := tien.Int64()
	return &chuoi, &vnd, nil
}

// TongMua cộng các dòng gợi ý của cùng phản hồi; gợi ý, chủ quán quyết, không cất (TQ3-07, I-025).
type TongMua struct {
	ItemCount       int64 `json:"item_count"`
	TotalVnd        int64 `json:"total_vnd"`
	UnpricedCount   int64 `json:"unpriced_count"`
	UncomputedCount int64 `json:"uncomputed_count"`
}

func tongMua(supply []NguyenLieuKy) (out TongMua, err error) {
	for _, thu := range supply {
		if thu.SuggestedQuantity == nil {
			out.UncomputedCount++
			continue
		}
		// goiYMua trả đúng "0" khi đã đủ, không bao giờ âm.
		if *thu.SuggestedQuantity == "0" {
			continue
		}
		out.ItemCount++
		if thu.EstimatedCostVnd == nil {
			out.UnpricedCount++
			continue
		}
		if *thu.EstimatedCostVnd > math.MaxInt64-out.TotalVnd {
			return TongMua{}, fmt.Errorf("tổng tiền mua theo gợi ý vượt giới hạn int64")
		}
		out.TotalVnd += *thu.EstimatedCostVnd
	}
	return out, nil
}
