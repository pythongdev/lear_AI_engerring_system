package ket

import (
	"context"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

var DongKhongDem = authz.Door{Code: "ket/dong_khong_dem", Need: authz.NeedOwner}

// KhongDem là trạng thái của ngày chủ quán đóng mà không đếm két (ADR-187 điểm 3): khoá như ngày đã đối soát, không có số lệch.
const KhongDem = "uncounted"

// DongNgayKhongDem khoá riêng ngày như cửa ký, nên không lần đếm hay lần ghi tiền nào lọt vào giữa.
func (s *Service) DongNgayKhongDem(ctx context.Context, nguoi int64, ngay, lyDo string) (id int64, err error) {
	err = authz.Run(ctx, s.pool, nguoi, DongKhongDem, func(tx pgx.Tx) error {
		moc, err := ngayban.DongHo(ctx, tx)
		if err != nil {
			return err
		}
		if err = ngayban.Khoa(ctx, tx, ngay, true); err != nil {
			return err
		}
		repo := newRepository(tx)
		// Hôm nay vẫn còn đếm được.
		daQua, err := repo.ngayDaQua(ctx, ngay, moc)
		if err != nil {
			return err
		}
		if !daQua {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "sale_date"}
		}
		daDong, daDem, err := repo.docKhongDem(ctx, ngay)
		if err != nil {
			return err
		}
		if daDong {
			return apierr.Error{Code: apierr.CodeSaleDayClosedUncounted}
		}
		if daDem {
			return apierr.Error{Code: apierr.CodeCashDayCounted}
		}
		_, conGiay, err := repo.soGiay(ctx, ngay)
		if err != nil {
			return err
		}
		if conGiay > 0 {
			return apierr.Error{Code: apierr.CodePaperEntriesPending}
		}
		id, err = repo.themNgayKhongDem(ctx, ngay, lyDo)
		return err
	})
	return id, err
}
