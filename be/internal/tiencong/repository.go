package tiencong

import (
	"context"
	"time"

	"banhcuon/be/internal/tiencong/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func textPtr(t pgtype.Text) *string {
	if !t.Valid {
		return nil
	}
	v := t.String
	return &v
}

func timePtr(t pgtype.Timestamptz) *time.Time {
	if !t.Valid {
		return nil
	}
	v := t.Time
	return &v
}

func pgText(s *string) pgtype.Text {
	if s == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *s, Valid: true}
}

func pgDate(d time.Time) pgtype.Date {
	return pgtype.Date{Time: d, Valid: true}
}

func toWageEntry(id, workerID int64, workerName, periodKind string, periodDate pgtype.Date, amountVnd, createdBy int64, createdAt, voidedAt pgtype.Timestamptz) WageEntry {
	return WageEntry{
		WageEntryID:       id,
		WorkerPersonID:    workerID,
		WorkerName:        workerName,
		PeriodKind:        periodKind,
		PeriodDate:        periodDate.Time.Format("2006-01-02"),
		AmountVnd:         amountVnd,
		CreatedByPersonID: createdBy,
		CreatedAt:         createdAt.Time,
		VoidedAt:          timePtr(voidedAt),
	}
}

func (r repository) khaiLyDo(ctx context.Context, reason string) error {
	return r.q.KhaiLyDo(ctx, reason)
}

func (r repository) homNay(ctx context.Context) (time.Time, error) {
	d, err := r.q.HomNay(ctx)
	return d.Time, err
}

func (r repository) hienTai(ctx context.Context) (time.Time, error) {
	t, err := r.q.HienTai(ctx)
	return t.Time, err
}

func (r repository) khoaNguoi(ctx context.Context, id int64) (bool, *string, error) {
	row, err := r.q.KhoaNguoi(ctx, id)
	if err != nil {
		return false, nil, err
	}
	return row.IsOwner, textPtr(row.PayRhythmCode), nil
}

func (r repository) datNhipTra(ctx context.Context, id int64, payRhythm *string) error {
	return r.q.DatNhipTra(ctx, sqlcgen.DatNhipTraParams{
		ID:            id,
		PayRhythmCode: pgText(payRhythm),
	})
}

func (r repository) nhipNguoi(ctx context.Context, id int64) (PayRhythm, error) {
	row, err := r.q.NhipNguoi(ctx, id)
	if err != nil {
		return PayRhythm{}, err
	}
	return PayRhythm{
		PersonID:    row.ID,
		DisplayName: row.DisplayName,
		PayRhythm:   textPtr(row.PayRhythmCode),
	}, nil
}

func (r repository) ghi(ctx context.Context, workerID int64, periodKind string, periodDate time.Time, amountVnd int64) (int64, error) {
	return r.q.Ghi(ctx, sqlcgen.GhiParams{
		WorkerPersonID: workerID,
		PeriodKindCode: periodKind,
		PeriodDate:     pgDate(periodDate),
		AmountVnd:      amountVnd,
	})
}

func (r repository) khoaDong(ctx context.Context, id int64) (int64, error) {
	return r.q.KhoaDong(ctx, id)
}

func (r repository) sua(ctx context.Context, id, amountVnd int64) error {
	return r.q.Sua(ctx, sqlcgen.SuaParams{ID: id, AmountVnd: amountVnd})
}

func (r repository) bo(ctx context.Context, id int64) (int64, error) {
	return r.q.Bo(ctx, id)
}

func (r repository) dong(ctx context.Context, id int64) (WageEntry, error) {
	row, err := r.q.Dong(ctx, id)
	if err != nil {
		return WageEntry{}, err
	}
	return toWageEntry(
		row.ID, row.WorkerPersonID, row.WorkerName, row.PeriodKindCode,
		row.PeriodDate, row.AmountVnd, row.CreatedByPersonID, row.CreatedAt, row.VoidedAt,
	), nil
}

func (r repository) docNguoi(ctx context.Context) ([]PayRhythm, error) {
	rows, err := r.q.DocNguoi(ctx)
	if err != nil {
		return nil, err
	}
	out := make([]PayRhythm, 0, len(rows))
	for _, row := range rows {
		out = append(out, PayRhythm{
			PersonID:    row.ID,
			DisplayName: row.DisplayName,
			PayRhythm:   textPtr(row.PayRhythmCode),
		})
	}
	return out, nil
}

func (r repository) docDong(ctx context.Context, from, to time.Time) ([]WageEntry, error) {
	rows, err := r.q.DocDong(ctx, sqlcgen.DocDongParams{
		Column1: pgDate(from),
		Column2: pgDate(to),
	})
	if err != nil {
		return nil, err
	}
	out := make([]WageEntry, 0, len(rows))
	for _, row := range rows {
		out = append(out, toWageEntry(
			row.ID, row.WorkerPersonID, row.WorkerName, row.PeriodKindCode,
			row.PeriodDate, row.AmountVnd, row.CreatedByPersonID, row.CreatedAt, row.VoidedAt,
		))
	}
	return out, nil
}
