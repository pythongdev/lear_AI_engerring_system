package tiencong

import (
	"context"
	"time"

	"banhcuon/be/internal/tiencong/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// dongCongTuan: tên trong gói của dòng sinh sẵn, để chỉ file này nhập code sinh (QC-13).
type dongCongTuan = sqlcgen.CongTuanRow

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

func (r repository) gioQuan(ctx context.Context) (*time.Location, error) {
	zone, err := r.q.MuiGio(ctx)
	if err != nil {
		return nil, err
	}
	return time.LoadLocation(zone)
}

func timeIn(t pgtype.Timestamptz, loc *time.Location) *time.Time {
	if !t.Valid {
		return nil
	}
	v := t.Time.In(loc)
	return &v
}

func (r repository) docLuc(ctx context.Context) (time.Time, error) {
	loc, err := r.gioQuan(ctx)
	if err != nil {
		return time.Time{}, err
	}
	t, err := r.hienTai(ctx)
	return t.In(loc), err
}

func (r repository) datMuc(ctx context.Context, workerID int64, tuNgay time.Time, muc int64) (int64, error) {
	return r.q.DatMuc(ctx, sqlcgen.DatMucParams{WorkerPersonID: workerID, EffectiveDate: pgDate(tuNgay), AmountVnd: muc})
}

func (r repository) khoaMuc(ctx context.Context, id int64) (int64, error) {
	return r.q.KhoaMuc(ctx, id)
}

func (r repository) suaMuc(ctx context.Context, id, muc int64) error {
	return r.q.SuaMuc(ctx, sqlcgen.SuaMucParams{ID: id, AmountVnd: muc})
}

func (r repository) boMuc(ctx context.Context, id int64) (int64, error) { return r.q.BoMuc(ctx, id) }

// docMuc với id = 0 đọc mọi mức chưa bỏ.
func (r repository) docMuc(ctx context.Context, id int64) ([]HourlyRate, error) {
	loc, err := r.gioQuan(ctx)
	if err != nil {
		return nil, err
	}
	rows, err := r.q.DocMuc(ctx, id)
	if err != nil {
		return nil, err
	}
	out := make([]HourlyRate, 0, len(rows))
	for _, v := range rows {
		out = append(out, HourlyRate{
			HourlyRateID: v.ID, WorkerPersonID: v.WorkerPersonID, WorkerName: v.WorkerName,
			EffectiveDate: v.EffectiveDate.Time.Format("2006-01-02"), AmountVnd: v.AmountVnd,
			CreatedByPersonID: v.CreatedByPersonID, CreatedAt: v.CreatedAt.Time.In(loc), VoidedAt: timeIn(v.VoidedAt, loc),
		})
	}
	return out, nil
}

func (r repository) muc(ctx context.Context, id int64) (HourlyRate, error) {
	rows, err := r.docMuc(ctx, id)
	if err != nil {
		return HourlyRate{}, err
	}
	if len(rows) == 0 {
		return HourlyRate{}, pgx.ErrNoRows
	}
	return rows[0], nil
}

func (r repository) congNgay(ctx context.Context, ngay time.Time) ([]DayWagePerson, error) {
	loc, err := r.gioQuan(ctx)
	if err != nil {
		return nil, err
	}
	rows, err := r.q.CongNgay(ctx, pgDate(ngay))
	if err != nil {
		return nil, err
	}
	out := make([]DayWagePerson, 0, len(rows))
	for _, v := range rows {
		p := DayWagePerson{
			WorkerPersonID: v.WorkerPersonID, WorkerName: v.WorkerName,
			ArriveAt: timeIn(v.ArriveAt, loc), ArrivedAt: timeIn(v.ArrivedAt, loc),
			LeaveAt: timeIn(v.LeaveAt, loc), LeftAt: timeIn(v.LeftAt, loc),
		}
		if v.AttendanceDayID.Valid {
			p.AttendanceDayID = &v.AttendanceDayID.Int64
		}
		if v.Muc > 0 {
			p.HourlyRateVnd = &v.Muc
		}
		if v.WageEntryID.Valid {
			p.RecordedWage = &RecordedWage{WageEntryID: v.WageEntryID.Int64, PeriodKind: v.PeriodKindCode.String,
				PeriodDate: v.PeriodDate.Time.Format("2006-01-02"), AmountVnd: v.AmountVnd.Int64}
		}
		out = append(out, p)
	}
	return out, nil
}

func (r repository) congTuan(ctx context.Context, chuNhat time.Time) ([]sqlcgen.CongTuanRow, error) {
	return r.q.CongTuan(ctx, pgDate(chuNhat))
}
