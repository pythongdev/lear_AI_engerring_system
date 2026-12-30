package combo

// SMN-15 (ADR-190 điểm 9): combo cần xem lại giá, giữ giá cũ và hoàn tác. Máy chỉ nhắc, không bao giờ tự đổi giá combo.

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

// GiuGia là cửa của sổ quyết giá: giữ giá cũ và hoàn tác lần giữ giá. Không khoá theo giờ bán vì không giá nào đổi.
var GiuGia = authz.Door{Code: "combo/giu_gia", Need: authz.NeedOwner}

// LyDo nói thứ gì đổi, từ bao nhiêu thành bao nhiêu kể từ lần quyết giá sau cùng; kind quyết những trường nào có mặt.
type LyDo struct {
	Kind         string    `json:"kind"`
	Name         *string   `json:"name"`
	ItemName     *string   `json:"item_name"`
	FromVND      *int64    `json:"from_vnd"`
	ToVND        *int64    `json:"to_vnd"`
	FromQuantity *int32    `json:"from_quantity"`
	ToQuantity   *int32    `json:"to_quantity"`
	ChangedAt    time.Time `json:"changed_at"`
}
type CanXemGia struct {
	ID         int64  `json:"menu_combo_id"`
	Name       string `json:"name"`
	PriceVND   int64  `json:"price_vnd"`
	ReviewCode string `json:"review_code"`
	Reasons    []LyDo `json:"reasons"`
}
type DanhSachXemGia struct {
	Reviews []CanXemGia `json:"reviews"`
}
type LanGiuGia struct {
	ID int64 `json:"menu_combo_price_decision_id"`
}

func (s *Service) XemGia(ctx context.Context, nguoi int64) (out DanhSachXemGia, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out.Reviews, e = newRepository(tx).xemGia(ctx, 0)
		return e
	})
	return
}

// GiuGiaCu chỉ nhận khi danh sách lý do vẫn đúng như người bấm đang thấy: người khác vừa sửa giá, vừa giữ giá, hay giá gốc vừa đổi
// thêm thì từ chối, để hai người cùng bấm không ra hai kết quả trái nhau (SMN-15 A4).
func (s *Service) GiuGiaCu(ctx context.Context, nguoi, id int64, dau string) (out LanGiuGia, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GiuGia, func(tx pgx.Tx) error {
		r := newRepository(tx)
		dangAn, _, e := r.khoaDoc(ctx, id)
		if e != nil {
			return e
		}
		if dangAn {
			return apierr.Error{Code: apierr.CodeMenuComboHidden}
		}
		if e := r.khoaGoc(ctx, id); e != nil {
			return e
		}
		ds, e := r.xemGia(ctx, id)
		if e != nil {
			return e
		}
		if len(ds) == 0 || ds[0].ReviewCode != dau {
			return apierr.Error{Code: apierr.CodeMenuComboPriceReviewStale}
		}
		out.ID, e = r.giuGia(ctx, id, 0)
		return e
	})
	return
}

// HoanTacGiuGia thêm một dòng trỏ vào lần giữ giá, chỉ khi nó còn là lần giữ giá sau cùng có hiệu lực.
func (s *Service) HoanTacGiuGia(ctx context.Context, nguoi, id, lan int64) (out LanGiuGia, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GiuGia, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, _, e := r.khoaDoc(ctx, id); e != nil {
			return e
		}
		t, e := r.timGiuGia(ctx, id, lan)
		if e != nil {
			return e
		}
		if !t.Co {
			return apierr.Error{Code: apierr.CodeMenuComboPriceDecisionNotFound}
		}
		if t.Cuoi != lan {
			return apierr.Error{Code: apierr.CodeMenuComboPriceDecisionSuperseded}
		}
		out.ID, e = r.giuGia(ctx, id, lan)
		return e
	})
	return
}

func (r repository) xemGia(ctx context.Context, id int64) ([]CanXemGia, error) {
	rows, err := r.q.XemGia(ctx, id)
	if err != nil {
		return nil, err
	}
	out := make([]CanXemGia, 0, len(rows))
	for _, d := range rows {
		c := CanXemGia{ID: d.ID, Name: d.Name, PriceVND: d.PriceVnd, ReviewCode: d.Dau}
		if err := json.Unmarshal(d.LyDo, &c.Reasons); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, nil
}
func (r repository) khoaGoc(ctx context.Context, id int64) error {
	return errors.Join(r.q.KhoaMonGoc(ctx, id), r.q.KhoaGiaGoc(ctx, id), r.q.KhoaPhuThuGoc(ctx, id))
}
