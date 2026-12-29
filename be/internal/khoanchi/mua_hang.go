package khoanchi

import (
	"context"
	"strings"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// Mối, số chứng từ và mua nợ của một khoản (TKY-19, ADR-187 điểm 5). Đi câu SQL và cửa riêng để ba cửa sửa khác không xoá mất cờ mua nợ.

var SuaMuaHang = authz.Door{Code: "khoanchi/sua_mua_hang", Need: authz.NeedOwner}

const chungTuToiDa = 100

// kiem cắt khoảng trắng số chứng từ (trắng là không có) và đòi mua nợ thì phải nói nợ mối nào. Trả tên ô sai, rỗng là đúng.
func (m *MuaHang) kiem() string {
	if m.SupplierID != nil && *m.SupplierID <= 0 || m.OnCredit && m.SupplierID == nil {
		return "supplier_id"
	}
	if m.DocumentNo != nil {
		so := strings.TrimSpace(*m.DocumentNo)
		if !utf8.ValidString(so) || utf8.RuneCountInString(so) > chungTuToiDa {
			return "document_no"
		}
		if m.DocumentNo = &so; so == "" {
			m.DocumentNo = nil
		}
	}
	return ""
}

// DatMuaHang thay cả ba ô. Két chỉ đổi khi cờ mua nợ đổi trên khoản của loại trả từ két, nên chỉ lúc ấy mới đòi ngày chưa đối soát.
func (s *Service) DatMuaHang(ctx context.Context, actor, id int64, m MuaHang, reason string) (out Khoan, err error) {
	err = authz.Run(ctx, s.pool, actor, SuaMuaHang, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		cu, e := repo.khoaKhoan(ctx, id)
		if e != nil {
			return notFound(e, apierr.CodeExpenseNotFound)
		}
		if m.OnCredit && cu.BillMonth != "" {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "on_credit"}
		}
		if m.OnCredit {
			loai, e := repo.timLoai(ctx, cu.ExpenseCategoryID)
			if e != nil {
				return notFound(e, apierr.CodeExpenseCategoryNotFound)
			}
			if loai.OwnerWage {
				return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "on_credit"}
			}
		}
		if cu.CategoryFromTill && cu.OnCredit != m.OnCredit {
			if e := ngayban.KhoaChuaKy(ctx, tx, cu.PaidDate); e != nil {
				return e
			}
		}
		if e := vongdoi.CoVet(ctx, tx, reason, func() error { return repo.suaMuaHang(ctx, id, m) }); e != nil {
			return e
		}
		out, e = repo.docKhoan(ctx, id)
		return e
	})
	return
}
