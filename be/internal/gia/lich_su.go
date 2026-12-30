package gia

// SMN-16 (ADR-190 điểm 10): một cửa đọc các lần đổi giá gốc, phụ thu và giá combo. Đọc thẳng vết, không giữ bảng riêng.

import (
	"context"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

// thuCoGia nối kind của hợp đồng với bảng, cột giá và lời từ chối khi không có.
var thuCoGia = map[string]struct {
	bang, cot string
	khongCo   apierr.Code
}{
	"component": {"menu_component", "base_price_vnd", apierr.CodeMenuComponentNotFound},
	"option":    {"menu_option", "surcharge_vnd", apierr.CodeMenuOptionNotFound},
	"combo":     {"menu_combo", "price_vnd", apierr.CodeMenuComboNotFound},
}

type LanDoiGia struct {
	ID         int64     `json:"price_change_id"`
	FromVnd    int64     `json:"from_vnd"`
	ToVnd      int64     `json:"to_vnd"`
	Reason     string    `json:"reason"`
	PersonName string    `json:"person_name"`
	ChangedAt  time.Time `json:"changed_at"`
}
type LichSuGia struct {
	Changes      []LanDoiGia `json:"changes"`
	NextBeforeID *int64      `json:"next_before_id"`
}

// LichSu trả mới nhất trước; truoc = 0 là trang đầu. Lấy thêm một dòng để biết còn trang sau.
func (s *Service) LichSu(ctx context.Context, nguoi int64, loai string, id, truoc int64, toiDa int32) (LichSuGia, error) {
	out := LichSuGia{Changes: []LanDoiGia{}}
	t, ok := thuCoGia[loai]
	if !ok {
		return out, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "kind"}
	}
	err := authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		co, e := r.coThuCoGia(ctx, t.bang, id)
		if e != nil {
			return e
		}
		if !co {
			return apierr.Error{Code: t.khongCo}
		}
		rows, e := r.lichSuGia(ctx, t.bang, t.cot, id, truoc, toiDa+1)
		if e != nil {
			return e
		}
		if len(rows) > int(toiDa) {
			rows = rows[:toiDa]
			out.NextBeforeID = &rows[toiDa-1].ID
		}
		for _, d := range rows {
			out.Changes = append(out.Changes, LanDoiGia{ID: d.ID, FromVnd: d.Cu, ToVnd: d.Moi, Reason: d.Reason, PersonName: d.DisplayName, ChangedAt: d.RevisedAt.Time})
		}
		return nil
	})
	return out, err
}
