// Package ghinhanh giữ ghi nhanh của chủ quán và cửa đọc cuối buổi (ADR-164, QLN-05). Mỗi ghi chú thuộc ngày bán lúc ghi;
// đánh dấu xong, bỏ đánh dấu và ẩn là sửa có vết. Ghi âm (QLN-08, ADR-167) ở ghi_am.go.
package ghinhanh

import (
	"context"
	"errors"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	Them    = authz.Door{Code: "ghinhanh/them", Need: authz.NeedOwner}
	DanhDau = authz.Door{Code: "ghinhanh/danh_dau", Need: authz.NeedOwner}
	An      = authz.Door{Code: "ghinhanh/an", Need: authz.NeedOwner}
)

type GhiChu struct {
	ID                int64      `json:"quick_note_id"`
	SaleDate          string     `json:"sale_date"`
	Body              string     `json:"body"`
	CreatedByPersonID int64      `json:"created_by_person_id"`
	CreatedAt         time.Time  `json:"created_at"`
	DoneAt            *time.Time `json:"done_at"`
	DoneByPersonID    *int64     `json:"done_by_person_id"`
	HasRecording      bool       `json:"has_recording"`
}
type DanhSach struct {
	SaleDate string    `json:"sale_date"`
	Notes    []GhiChu  `json:"notes"`
	ReadAt   time.Time `json:"read_at"`
}
type YeuCauGhi struct {
	Body *string `json:"body"`
}
type YeuCauDanhDau struct {
	Done *bool `json:"done"`
}
type Service struct {
	pool *pgxpool.Pool
	kho  string
}

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

var khongCo = apierr.Error{Code: apierr.CodeQuickNoteNotFound}

// MaGhiChu đọc mã ghi chú trên đường dẫn: số nguyên dương.
func MaGhiChu(raw string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, invalid("quick_note_id")
	}
	return id, nil
}

// ngay đọc sale_date tuỳ chọn: rỗng là hôm nay theo lịch Việt Nam (nil), khác rỗng phải là ngày YYYY-MM-DD.
func ngay(raw string) (*time.Time, error) {
	if raw == "" {
		return nil, nil
	}
	d, err := time.Parse("2006-01-02", raw)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != raw {
		return nil, invalid("sale_date")
	}
	return &d, nil
}

// Doc đọc ghi chú chưa ẩn của một ngày bán; chiChuaXong là cửa đọc cuối buổi (ADR-164 điểm 5).
func (s *Service) Doc(ctx context.Context, personID int64, saleDate string, chiChuaXong bool) (out DanhSach, err error) {
	date, err := ngay(saleDate)
	if err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, personID, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		d := date
		if d == nil {
			homNay, e := r.homNay(ctx)
			if e != nil {
				return e
			}
			d = &homNay
		}
		var e error
		out, e = r.doc(ctx, *d, chiChuaXong)
		return e
	})
	return
}

func (s *Service) Them(ctx context.Context, personID int64, p YeuCauGhi) (out GhiChu, err error) {
	if p.Body == nil || !utf8.ValidString(*p.Body) || strings.TrimSpace(*p.Body) == "" || utf8.RuneCountInString(*p.Body) > 500 {
		return out, invalid("body")
	}
	err = authz.Run(ctx, s.pool, personID, Them, func(tx pgx.Tx) error {
		r := newRepository(tx)
		id, e := r.them(ctx, *p.Body)
		if e != nil {
			return e
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}

// DanhDau: hình → quyền → ghi chú chưa ẩn (khoá dòng) → đổi trạng thái có vết, lý do là mã cửa; đặt đúng trạng thái đang
// có thì không ghi (ADR-164 điểm 3).
func (s *Service) DanhDau(ctx context.Context, personID, id int64, p YeuCauDanhDau) (out GhiChu, err error) {
	if p.Done == nil {
		return out, invalid("done")
	}
	err = authz.Run(ctx, s.pool, personID, DanhDau, func(tx pgx.Tx) error {
		r := newRepository(tx)
		dangXong, e := r.trangThai(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return khongCo
		}
		if e != nil {
			return e
		}
		if dangXong != *p.Done {
			if e = r.khaiLyDo(ctx, DanhDau.Code); e != nil {
				return e
			}
			if _, e = r.danhDau(ctx, id, *p.Done); e != nil {
				return e
			}
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}

// An: hình → quyền → ghi chú chưa ẩn → UPDATE có vết với lý do là mã cửa (ADR-164 điểm 4).
func (s *Service) An(ctx context.Context, personID, id int64) (out GhiChu, err error) {
	err = authz.Run(ctx, s.pool, personID, An, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khaiLyDo(ctx, An.Code); e != nil {
			return e
		}
		n, e := r.an(ctx, id)
		if e != nil {
			return e
		}
		if n == 0 {
			return khongCo
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}
