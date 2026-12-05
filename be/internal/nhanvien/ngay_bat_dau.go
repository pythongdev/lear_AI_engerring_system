package nhanvien

import (
	"context"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

var SuaNgayBatDau = authz.Door{Code: "nhanvien/sua_ngay_bat_dau", Need: authz.NeedOwner}

func (s *Service) SuaNgayBatDau(ctx context.Context, actor, id int64, ngay *time.Time) (out StaffProfile, err error) {
	err = authz.Run(ctx, s.pool, actor, SuaNgayBatDau, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaNhanVien(ctx, id, "person_id"); e != nil {
			return e
		}
		if ngay != nil {
			moc, e := ngayban.DongHo(ctx, tx)
			if e != nil {
				return e
			}
			homNay, e := r.ngayHomNay(ctx, moc)
			if e != nil {
				return e
			}
			if ngay.Format("2006-01-02") > homNay {
				return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "start_date"}
			}
		}
		// QD-52 chế độ mềm: trigger chỉ ghi vết khi giao dịch có lý do.
		if e := r.khaiLyDo(ctx); e != nil {
			return e
		}
		var e error
		out, e = r.suaNgayBatDau(ctx, id, ngay)
		return e
	})
	return
}
