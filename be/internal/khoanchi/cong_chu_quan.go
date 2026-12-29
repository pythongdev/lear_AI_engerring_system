package khoanchi

import (
	"context"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// DatCongChuQuan bật hay tắt cờ công của chủ quán trên một loại chi (TKY-23, ADR-187 điểm 2). Cờ không đổi lãi; nó chỉ nói khoản ấy trừ trên sổ mà
// tiền không rời tay chủ quán.
var DatCongChuQuan = authz.Door{Code: "khoanchi/dat_cong_chu_quan", Need: authz.NeedOwner}

func (s *Service) DatCongChuQuan(ctx context.Context, actor, id int64, bat bool, reason string) (out Loai, err error) {
	err = authz.Run(ctx, s.pool, actor, DatCongChuQuan, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		if e := repo.khoaLoai(ctx, id); e != nil {
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		}
		loai, e := repo.timLoai(ctx, id)
		if e != nil {
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		}
		if bat && (loai.PaidFromTill || loai.TracksSupply) {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "owner_wage"}
		}
		// Chủ quán không nợ chính mình; loại còn khoản mua nợ mà mang cờ thì khoản ấy sửa số tiền cũng bị từ chối.
		if bat {
			no, e := repo.loaiConMuaNo(ctx, id)
			if e != nil {
				return e
			}
			if no {
				return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "owner_wage"}
			}
		}
		return vongdoi.CoVet(ctx, tx, reason, func() error {
			var e error
			out, e = repo.datCongChuQuan(ctx, id, bat)
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		})
	})
	return out, err
}
