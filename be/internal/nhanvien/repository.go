package nhanvien

import (
	"context"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/nhanvien/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{q: sqlcgen.New(tx)} }

func hoSo(id int64, ten string, ngay pgtype.Date) StaffProfile {
	out := StaffProfile{PersonID: id, DisplayName: ten}
	if ngay.Valid {
		value := ngay.Time.Format("2006-01-02")
		out.StartDate = &value
	}
	return out
}

func (r repository) docHoSo(ctx context.Context) ([]StaffProfile, error) {
	rows, err := r.q.DocHoSo(ctx)
	if err != nil {
		return nil, err
	}
	out := make([]StaffProfile, 0, len(rows))
	for _, row := range rows {
		out = append(out, hoSo(row.ID, row.DisplayName, row.StartDate))
	}
	return out, nil
}

func (r repository) khoaNhanVien(ctx context.Context, id int64) error {
	owner, err := r.q.KhoaNguoi(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodePersonNotFound}
	}
	if err != nil {
		return err
	}
	if owner {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "person_id"}
	}
	return nil
}

func (r repository) ngayHomNay(ctx context.Context, moc time.Time) (string, error) {
	return r.q.NgayHomNay(ctx, pgtype.Timestamptz{Time: moc, Valid: true})
}

func (r repository) khaiLyDo(ctx context.Context) error {
	return r.q.KhaiLyDo(ctx)
}

func (r repository) suaNgayBatDau(ctx context.Context, id int64, ngay *time.Time) (StaffProfile, error) {
	var date pgtype.Date
	if ngay != nil {
		date = pgtype.Date{Time: *ngay, Valid: true}
	}
	row, err := r.q.SuaNgayBatDau(ctx, sqlcgen.SuaNgayBatDauParams{ID: id, StartDate: date})
	if err != nil {
		return StaffProfile{}, err
	}
	return hoSo(row.ID, row.DisplayName, row.StartDate), nil
}
