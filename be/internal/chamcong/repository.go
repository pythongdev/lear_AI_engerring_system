package chamcong

import (
	"context"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/chamcong/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func date(d time.Time) pgtype.Date       { return pgtype.Date{Time: d, Valid: true} }
func instant(t *time.Time) pgtype.Timestamptz {
	if t == nil {
		return pgtype.Timestamptz{}
	}
	return pgtype.Timestamptz{Time: *t, Valid: true}
}
func textPtr(t pgtype.Text) *string {
	if !t.Valid {
		return nil
	}
	return &t.String
}
func timePtr(t pgtype.Timestamptz, loc *time.Location) *time.Time {
	if !t.Valid {
		return nil
	}
	moc := t.Time.In(loc)
	return &moc
}
func (r repository) laChuQuan(ctx context.Context, id int64) (bool, error) {
	return r.q.LaChuQuan(ctx, id)
}
func (r repository) quyNgay(ctx context.Context, moc time.Time) (string, error) {
	return r.q.QuyNgay(ctx, instant(&moc))
}
func (r repository) ghi(ctx context.Context, p YeuCau) (int64, error) {
	return r.q.Ghi(ctx, sqlcgen.GhiParams{WorkerPersonID: p.WorkerID, WorkDate: date(p.WorkDate), ArrivedAt: instant(p.ArrivedAt)})
}

// oSong là ô còn hiệu lực đã khoá, đủ để xét giờ về.
type oSong struct {
	workDate          string
	arrivedAt, leftAt *time.Time
}

func (r repository) khoa(ctx context.Context, id int64) (o oSong, err error) {
	row, err := r.q.Khoa(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return o, apierr.Error{Code: apierr.CodeAttendanceDayNotFound}
	}
	if err != nil {
		return o, err
	}
	if row.CancelledAt.Valid {
		return o, apierr.Error{Code: apierr.CodeAttendanceDayNotLive}
	}
	return oSong{workDate: row.WorkDate.Time.Format("2006-01-02"),
		arrivedAt: timePtr(row.ArrivedAt, time.UTC), leftAt: timePtr(row.LeftAt, time.UTC)}, nil
}
func (r repository) ghiGioVe(ctx context.Context, id int64, ve *time.Time) error {
	return r.q.GhiGioVe(ctx, sqlcgen.GhiGioVeParams{ID: id, LeftAt: instant(ve)})
}
func (r repository) huy(ctx context.Context, id int64, note string) error {
	return r.q.Huy(ctx, sqlcgen.HuyParams{ID: id, CancelNote: pgtype.Text{String: note, Valid: true}})
}
func (r repository) doc(ctx context.Context, id, worker int64, from, to time.Time) ([]Dong, error) {
	p := sqlcgen.DocParams{Column1: id, Column2: worker}
	if id == 0 {
		p.Column3, p.Column4 = date(from), date(to)
	}
	rows, err := r.q.Doc(ctx, p)
	if err != nil {
		return nil, err
	}
	out := make([]Dong, 0, len(rows))
	if len(rows) == 0 {
		return out, nil
	}
	zone, err := r.q.MuiGio(ctx)
	if err != nil {
		return nil, err
	}
	loc, err := time.LoadLocation(zone)
	if err != nil {
		return nil, err
	}
	for _, v := range rows {
		x := Dong{ID: v.ID, WorkerID: v.WorkerPersonID, WorkerName: v.WorkerName,
			WorkDate: v.WorkDate.Time.Format("2006-01-02"), ArrivedAt: timePtr(v.ArrivedAt, loc), LeftAt: timePtr(v.LeftAt, loc),
			PersonID: v.PersonID, PersonName: v.PersonName, CreatedAt: v.CreatedAt.Time.In(loc),
			CancelledAt: timePtr(v.CancelledAt, loc), CancelledByName: textPtr(v.CancelledByName), CancelNote: textPtr(v.CancelNote)}
		if v.CancelledByPersonID.Valid {
			x.CancelledBy = &v.CancelledByPersonID.Int64
		}
		out = append(out, x)
	}
	return out, nil
}
func (r repository) dong(ctx context.Context, id int64) (Dong, error) {
	rows, err := r.doc(ctx, id, 0, time.Time{}, time.Time{})
	if err != nil {
		return Dong{}, err
	}
	if len(rows) == 0 {
		return Dong{}, apierr.Error{Code: apierr.CodeAttendanceDayNotFound}
	}
	return rows[0], nil
}
