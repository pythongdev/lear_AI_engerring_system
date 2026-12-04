// Package chamcong giữ ô công và dấu huỷ, chỉ chủ quán đọc và ghi (NV-05).
package chamcong

import (
	"context"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var Ghi = authz.Door{Code: "chamcong/ghi", Need: authz.NeedOwner}
var Huy = authz.Door{Code: "chamcong/huy", Need: authz.NeedOwner}

type Dong struct {
	ID              int64      `json:"attendance_day_id"`
	WorkerID        int64      `json:"worker_person_id"`
	WorkerName      string     `json:"worker_name"`
	WorkDate        string     `json:"work_date"`
	ArrivedAt       *time.Time `json:"arrived_at"`
	PersonID        int64      `json:"person_id"`
	PersonName      string     `json:"person_name"`
	CreatedAt       time.Time  `json:"created_at"`
	CancelledAt     *time.Time `json:"cancelled_at"`
	CancelledBy     *int64     `json:"cancelled_by_person_id"`
	CancelledByName *string    `json:"cancelled_by_name"`
	CancelNote      *string    `json:"cancel_note"`
}
type YeuCau struct {
	WorkerID  int64
	WorkDate  time.Time
	ArrivedAt *time.Time
}
type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool} }
func invalid(field string) error             { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

func (s *Service) Doc(ctx context.Context, actor, worker int64, from, to time.Time) (out []Dong, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).doc(ctx, 0, worker, from, to)
		return e
	})
	return
}

func (s *Service) Ghi(ctx context.Context, actor int64, p YeuCau) (out Dong, err error) {
	err = authz.Run(ctx, s.pool, actor, Ghi, func(tx pgx.Tx) error {
		r := newRepository(tx)
		owner, e := r.laChuQuan(ctx, p.WorkerID)
		if e != nil {
			return e
		}
		if owner {
			return invalid("worker_person_id")
		}
		if p.ArrivedAt != nil {
			moc, e := ngayban.DongHo(ctx, tx)
			if e != nil {
				return e
			}
			date, e := r.quyNgay(ctx, *p.ArrivedAt)
			if e != nil {
				return e
			}
			if p.ArrivedAt.After(moc) || date != p.WorkDate.Format("2006-01-02") {
				return invalid("arrived_at")
			}
		}
		id, e := r.ghi(ctx, p)
		if e != nil {
			return e
		}
		out, e = r.dong(ctx, id)
		return e
	})
	return
}

func (s *Service) Huy(ctx context.Context, actor, id int64, note string) (out Dong, err error) {
	err = authz.Run(ctx, s.pool, actor, Huy, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoa(ctx, id); e != nil {
			return e
		}
		if e := vongdoi.CoVet(ctx, tx, note, func() error { return r.huy(ctx, id, note) }); e != nil {
			return e
		}
		var e error
		out, e = r.dong(ctx, id)
		return e
	})
	return
}
