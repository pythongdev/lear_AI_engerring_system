package nhanvien

import (
	"context"
	"time"

	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

var (
	ThemGhiChu = authz.Door{Code: "nhanvien/them_ghi_chu", Need: authz.NeedOwner}
	AnGhiChu   = authz.Door{Code: "nhanvien/an_ghi_chu", Need: authz.NeedOwner}
)

type StaffNote struct {
	StaffNoteID      int64      `json:"staff_note_id"`
	WorkerPersonID   int64      `json:"worker_person_id"`
	Body             string     `json:"body"`
	PersonID         int64      `json:"person_id"`
	PersonName       string     `json:"person_name"`
	CreatedAt        time.Time  `json:"created_at"`
	HiddenAt         *time.Time `json:"hidden_at"`
	HiddenByPersonID *int64     `json:"hidden_by_person_id"`
	HiddenByName     *string    `json:"hidden_by_name"`
}

func (s *Service) DocGhiChu(ctx context.Context, actor, worker int64, hidden bool) (out []StaffNote, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docGhiChu(ctx, 0, worker, hidden)
		return e
	})
	return
}

func (s *Service) ThemGhiChu(ctx context.Context, actor, worker int64, body string) (out StaffNote, err error) {
	err = authz.Run(ctx, s.pool, actor, ThemGhiChu, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaNhanVien(ctx, worker, "worker_person_id"); e != nil {
			return e
		}
		id, e := r.themGhiChu(ctx, worker, body)
		if e != nil {
			return e
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}

func (s *Service) AnGhiChu(ctx context.Context, actor, id int64) (out StaffNote, err error) {
	err = authz.Run(ctx, s.pool, actor, AnGhiChu, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaGhiChu(ctx, id); e != nil {
			return e
		}
		if e := r.khaiLyDoGhi(ctx, "nhanvien/an_ghi_chu"); e != nil {
			return e
		}
		if e := r.anGhiChu(ctx, id); e != nil {
			return e
		}
		var e error
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}
