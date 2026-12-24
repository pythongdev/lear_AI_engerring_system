package tingioden

import (
	"context"
	"encoding/json"
	"time"

	"banhcuon/be/internal/tingioden/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository                                 { return repository{sqlcgen.New(tx)} }
func (r repository) dau(ctx context.Context, code string) (int64, error) { return r.q.Dau(ctx, code) }
func (r repository) khaiLyDo(ctx context.Context, reason string) error {
	return r.q.KhaiLyDo(ctx, reason)
}
func (r repository) homNay(ctx context.Context) (time.Time, error) {
	d, err := r.q.HomNay(ctx)
	return d.Time, err
}
func (r repository) thay(ctx context.Context, worker int64, date time.Time) error {
	return r.q.Thay(ctx, sqlcgen.ThayParams{WorkerPersonID: worker, WorkDate: pgtype.Date{Time: date, Valid: true}})
}
func (r repository) gui(ctx context.Context, worker int64, date, arrive time.Time, leave *time.Time, code string) (int64, error) {
	var ve pgtype.Timestamptz
	if leave != nil {
		ve = pgtype.Timestamptz{Time: *leave, Valid: true}
	}
	return r.q.Gui(ctx, sqlcgen.GuiParams{
		WorkerPersonID: worker,
		WorkDate:       pgtype.Date{Time: date, Valid: true},
		ArriveAt:       pgtype.Timestamptz{Time: arrive, Valid: true},
		LeaveAt:        ve,
		SubmissionCode: code,
	})
}
func (r repository) khoa(ctx context.Context, id int64) error {
	_, err := r.q.Khoa(ctx, id)
	return err
}
func (r repository) xacNhan(ctx context.Context, id int64) error { return r.q.XacNhan(ctx, id) }
func (r repository) tin(ctx context.Context, id int64) (out Tin, err error) {
	data, err := r.q.Tin(ctx, id)
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(data, &out)
	return
}
func (r repository) theoNgay(ctx context.Context, date time.Time) (out Trang, err error) {
	data, err := r.q.TheoNgay(ctx, pgtype.Date{Time: date, Valid: true})
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(data, &out)
	return
}
func (r repository) cuaToi(ctx context.Context) (out Trang, err error) {
	data, err := r.q.CuaToi(ctx)
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(data, &out)
	return
}
