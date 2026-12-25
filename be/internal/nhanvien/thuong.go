package nhanvien

import (
	"context"
	"errors"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// Cửa ghi tiền thưởng (T-563, ADR-182 điểm 6, 7). Két trừ cả khoản ở ngày trả (I-021, I-028); số ngày chia chỉ đổi lãi ngày.

var (
	GhiThuong = authz.Door{Code: "nhanvien/ghi_thuong", Need: authz.NeedOwner}
	SuaThuong = authz.Door{Code: "nhanvien/sua_thuong", Need: authz.NeedOwner}
)

// TranNgayChiaThuong cùng số với CHECK của database.
const TranNgayChiaThuong = 366

type YeuCauThuong struct {
	WorkerPersonID int64
	AmountVnd      int64
	PaidDate       string // YYYY-MM-DD, đã kiểm hình
	SpreadDays     int32
}

func thuongTra(id int64, p YeuCauThuong) HolidayBonus {
	return HolidayBonus{HolidayBonusID: id, AmountVnd: p.AmountVnd, PaidDate: p.PaidDate, SpreadDays: p.SpreadDays}
}

func (r repository) ngayDaQua(ctx context.Context, tx pgx.Tx, ngay string) error {
	moc, err := ngayban.DongHo(ctx, tx)
	if err != nil {
		return err
	}
	homNay, err := r.ngayHomNay(ctx, moc)
	if err != nil {
		return err
	}
	if ngay > homNay {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "paid_date"}
	}
	return nil
}

func (s *Service) GhiThuong(ctx context.Context, actor int64, p YeuCauThuong) (out HolidayBonus, err error) {
	err = authz.Run(ctx, s.pool, actor, GhiThuong, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaNhanVien(ctx, p.WorkerPersonID, "worker_person_id"); e != nil {
			return e
		}
		if e := r.ngayDaQua(ctx, tx, p.PaidDate); e != nil {
			return e
		}
		if e := ngayban.KhoaChuaKy(ctx, tx, p.PaidDate); e != nil {
			return e
		}
		id, e := r.ghiThuong(ctx, p)
		out = thuongTra(id, p)
		return e
	})
	return
}

func (s *Service) SuaThuong(ctx context.Context, actor, id int64, p YeuCauThuong, reason string) (out HolidayBonus, err error) {
	err = authz.Run(ctx, s.pool, actor, SuaThuong, func(tx pgx.Tx) error {
		r := newRepository(tx)
		cu, e := r.khoaThuong(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeHolidayBonusNotFound}
		}
		if e != nil {
			return e
		}
		out = thuongTra(id, p)
		if cu == p {
			return nil
		}
		if cu.WorkerPersonID != p.WorkerPersonID {
			if e := r.khoaNhanVien(ctx, p.WorkerPersonID, "worker_person_id"); e != nil {
				return e
			}
		}
		if e := r.ngayDaQua(ctx, tx, p.PaidDate); e != nil {
			return e
		}
		// Chỉ số tiền và ngày trả chạm két; số ngày chia và người nhận đổi được cả khi ngày trả đã đối soát (điểm 7).
		if cu.AmountVnd != p.AmountVnd || cu.PaidDate != p.PaidDate {
			if e := ngayban.KhoaChuaKy(ctx, tx, cu.PaidDate, p.PaidDate); e != nil {
				return e
			}
		}
		return vongdoi.CoVet(ctx, tx, reason, func() error { return r.suaThuong(ctx, id, p) })
	})
	return
}
