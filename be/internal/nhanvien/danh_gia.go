package nhanvien

import (
	"context"
	"time"

	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

var (
	ThemDanhGia = authz.Door{Code: "nhanvien/them_danh_gia", Need: authz.NeedOwner}
	SuaDanhGia  = authz.Door{Code: "nhanvien/sua_danh_gia", Need: authz.NeedOwner}
	AnDanhGia   = authz.Door{Code: "nhanvien/an_danh_gia", Need: authz.NeedOwner}
)

type StaffReview struct {
	StaffReviewID    int64      `json:"staff_review_id"`
	WorkerPersonID   int64      `json:"worker_person_id"`
	PeriodCode       string     `json:"period_code"`
	PeriodStartDate  string     `json:"period_start_date"`
	RatingCode       string     `json:"rating_code"`
	Remark           *string    `json:"remark"`
	PersonID         int64      `json:"person_id"`
	PersonName       string     `json:"person_name"`
	CreatedAt        time.Time  `json:"created_at"`
	HiddenAt         *time.Time `json:"hidden_at"`
	HiddenByPersonID *int64     `json:"hidden_by_person_id"`
	HiddenByName     *string    `json:"hidden_by_name"`
}

type YeuCauDanhGia struct {
	WorkerPersonID  int64
	PeriodCode      string
	PeriodStartDate time.Time
	RatingCode      string
	Remark          *string
}

func (s *Service) DocDanhGia(ctx context.Context, actor, worker int64, period string, hidden bool) (out []StaffReview, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docDanhGia(ctx, 0, worker, period, hidden)
		return e
	})
	return
}

func (s *Service) ThemDanhGia(ctx context.Context, actor int64, p YeuCauDanhGia) (out StaffReview, err error) {
	err = authz.Run(ctx, s.pool, actor, ThemDanhGia, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaNhanVien(ctx, p.WorkerPersonID, "worker_person_id"); e != nil {
			return e
		}
		id, e := r.themDanhGia(ctx, p)
		if e != nil {
			return e
		}
		out, e = r.danhGia(ctx, id)
		return e
	})
	return
}

func (s *Service) SuaDanhGia(ctx context.Context, actor, id int64, p YeuCauDanhGia) (out StaffReview, err error) {
	err = authz.Run(ctx, s.pool, actor, SuaDanhGia, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaDanhGia(ctx, id); e != nil {
			return e
		}
		// QD-52 chế độ mềm: khai lý do cố định trước UPDATE để trigger ghi vết.
		if e := r.khaiLyDoGhi(ctx, "nhanvien/sua_danh_gia"); e != nil {
			return e
		}
		if e := r.suaDanhGia(ctx, id, p); e != nil {
			return e
		}
		var e error
		out, e = r.danhGia(ctx, id)
		return e
	})
	return
}

func (s *Service) AnDanhGia(ctx context.Context, actor, id int64) (out StaffReview, err error) {
	err = authz.Run(ctx, s.pool, actor, AnDanhGia, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaDanhGia(ctx, id); e != nil {
			return e
		}
		if e := r.khaiLyDoGhi(ctx, "nhanvien/an_danh_gia"); e != nil {
			return e
		}
		if e := r.anDanhGia(ctx, id); e != nil {
			return e
		}
		var e error
		out, e = r.danhGia(ctx, id)
		return e
	})
	return
}
