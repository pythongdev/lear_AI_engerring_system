package nhanvien

import (
	"context"
	"time"

	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

type StaffAdvance struct {
	StaffAdvanceID   int64  `json:"staff_advance_id"`
	AmountVnd        int64  `json:"amount_vnd"`
	PaidDate         string `json:"paid_date"`
	ApproverPersonID int64  `json:"approver_person_id"`
}

type HolidayBonus struct {
	HolidayBonusID int64  `json:"holiday_bonus_id"`
	AmountVnd      int64  `json:"amount_vnd"`
	PaidDate       string `json:"paid_date"`
	SpreadDays     int32  `json:"spread_days"`
}

type StaffPayments struct {
	Advances       []StaffAdvance `json:"advances"`
	HolidayBonuses []HolidayBonus `json:"holiday_bonuses"`
}

func (s *Service) DocKhoanCuaNguoi(ctx context.Context, actor, worker int64, tu, den time.Time) (out StaffPayments, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docKhoanCuaNguoi(ctx, worker, tu, den)
		return e
	})
	return
}
