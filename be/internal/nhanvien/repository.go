package nhanvien

import (
	"context"
	"errors"
	"slices"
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

func (r repository) docKhoanCuaNguoi(ctx context.Context, worker int64, tu, den time.Time) (StaffPayments, error) {
	from := pgtype.Date{Time: tu, Valid: true}
	to := pgtype.Date{Time: den, Valid: true}
	advances, err := r.q.DocTamUng(ctx, sqlcgen.DocTamUngParams{WorkerPersonID: worker, Column2: from, Column3: to})
	if err != nil {
		return StaffPayments{}, err
	}
	bonuses, err := r.q.DocThuongLeTet(ctx, sqlcgen.DocThuongLeTetParams{WorkerPersonID: worker, Column2: from, Column3: to})
	if err != nil {
		return StaffPayments{}, err
	}
	out := StaffPayments{
		Advances:       make([]StaffAdvance, 0, len(advances)),
		HolidayBonuses: make([]HolidayBonus, 0, len(bonuses)),
	}
	for _, row := range advances {
		out.Advances = append(out.Advances, StaffAdvance{
			StaffAdvanceID: row.ID, AmountVnd: row.AmountVnd,
			PaidDate: row.PaidDate.Time.Format("2006-01-02"), ApproverPersonID: row.ApproverPersonID,
		})
	}
	for _, row := range bonuses {
		out.HolidayBonuses = append(out.HolidayBonuses, HolidayBonus{
			HolidayBonusID: row.ID, AmountVnd: row.AmountVnd, PaidDate: row.PaidDate.Time.Format("2006-01-02"),
			SpreadDays: row.SpreadDays,
		})
	}
	return out, nil
}

func (r repository) khoaThuong(ctx context.Context, id int64) (YeuCauThuong, error) {
	row, err := r.q.KhoaThuong(ctx, id)
	if err != nil {
		return YeuCauThuong{}, err
	}
	return YeuCauThuong{
		WorkerPersonID: row.WorkerPersonID, AmountVnd: row.AmountVnd,
		PaidDate: row.PaidDate.Time.Format("2006-01-02"), SpreadDays: row.SpreadDays,
	}, nil
}

func (r repository) ghiThuong(ctx context.Context, p YeuCauThuong) (int64, error) {
	return r.q.GhiThuong(ctx, sqlcgen.GhiThuongParams{WorkerPersonID: p.WorkerPersonID, AmountVnd: p.AmountVnd, Column3: p.PaidDate, SpreadDays: p.SpreadDays})
}

func (r repository) suaThuong(ctx context.Context, id int64, p YeuCauThuong) error {
	return r.q.SuaThuong(ctx, sqlcgen.SuaThuongParams{ID: id, WorkerPersonID: p.WorkerPersonID, AmountVnd: p.AmountVnd, Column4: p.PaidDate, SpreadDays: p.SpreadDays})
}

func (r repository) khoaNhanVien(ctx context.Context, id int64, field string) error {
	owner, err := r.q.KhoaNguoi(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodePersonNotFound}
	}
	if err != nil {
		return err
	}
	if owner {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field}
	}
	return nil
}

func (r repository) ngayHomNay(ctx context.Context, moc time.Time) (string, error) {
	return r.q.NgayHomNay(ctx, pgtype.Timestamptz{Time: moc, Valid: true})
}

func (r repository) khaiLyDo(ctx context.Context) error {
	return r.q.KhaiLyDo(ctx)
}

func (r repository) khaiLyDoGhi(ctx context.Context, reason string) error {
	return r.q.KhaiLyDoGhi(ctx, reason)
}

func khoaDong(err error, hidden pgtype.Timestamptz, absent, gone apierr.Code) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return apierr.Error{Code: absent}
	}
	if err != nil {
		return err
	}
	if hidden.Valid {
		return apierr.Error{Code: gone}
	}
	return nil
}

func textPtr(v pgtype.Text) *string {
	if !v.Valid {
		return nil
	}
	return &v.String
}

func textValue(v *string) pgtype.Text {
	if v == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *v, Valid: true}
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

func (r repository) khoaDanhGia(ctx context.Context, id int64) error {
	h, err := r.q.KhoaDanhGia(ctx, id)
	return khoaDong(err, h, apierr.CodeStaffReviewNotFound, apierr.CodeStaffReviewHidden)
}

func (r repository) themDanhGia(ctx context.Context, p YeuCauDanhGia) (int64, error) {
	return r.q.ThemDanhGia(ctx, sqlcgen.ThemDanhGiaParams{
		WorkerPersonID: p.WorkerPersonID, PeriodCode: p.PeriodCode,
		PeriodStartDate: pgtype.Date{Time: p.PeriodStartDate, Valid: true},
		RatingCode:      p.RatingCode, Remark: textValue(p.Remark),
	})
}

func (r repository) suaDanhGia(ctx context.Context, id int64, p YeuCauDanhGia) error {
	return r.q.SuaDanhGia(ctx, sqlcgen.SuaDanhGiaParams{ID: id, RatingCode: p.RatingCode, Remark: textValue(p.Remark)})
}

func (r repository) anDanhGia(ctx context.Context, id int64) error {
	return r.q.AnDanhGia(ctx, id)
}

func (r repository) docDanhGia(ctx context.Context, id, worker int64, period string, hidden bool) ([]StaffReview, error) {
	rows, err := r.q.DocDanhGia(ctx, sqlcgen.DocDanhGiaParams{Column1: id, Column2: worker, Column3: period, Column4: hidden})
	if err != nil {
		return nil, err
	}
	out := make([]StaffReview, 0, len(rows))
	for _, v := range rows {
		x := StaffReview{
			StaffReviewID: v.ID, WorkerPersonID: v.WorkerPersonID, PeriodCode: v.PeriodCode,
			PeriodStartDate: v.PeriodStartDate.Time.Format("2006-01-02"), RatingCode: v.RatingCode,
			Remark: textPtr(v.Remark), PersonID: v.PersonID, PersonName: v.PersonName,
			CreatedAt: v.CreatedAt.Time, HiddenByName: textPtr(v.HiddenByName),
		}
		if v.HiddenAt.Valid {
			x.HiddenAt = &v.HiddenAt.Time
		}
		if v.HiddenByPersonID.Valid {
			x.HiddenByPersonID = &v.HiddenByPersonID.Int64
		}
		out = append(out, x)
	}
	return out, nil
}

func (r repository) danhGia(ctx context.Context, id int64) (StaffReview, error) {
	rows, err := r.docDanhGia(ctx, id, 0, "", true)
	if err != nil {
		return StaffReview{}, err
	}
	if len(rows) == 0 {
		return StaffReview{}, apierr.Error{Code: apierr.CodeStaffReviewNotFound}
	}
	return rows[0], nil
}

func (r repository) khoaGhiChu(ctx context.Context, id int64) error {
	h, err := r.q.KhoaGhiChu(ctx, id)
	return khoaDong(err, h, apierr.CodeStaffNoteNotFound, apierr.CodeStaffNoteHidden)
}

func (r repository) themGhiChu(ctx context.Context, worker int64, body string) (int64, error) {
	return r.q.ThemGhiChu(ctx, sqlcgen.ThemGhiChuParams{WorkerPersonID: worker, Body: body})
}

func (r repository) anGhiChu(ctx context.Context, id int64) error {
	return r.q.AnGhiChu(ctx, id)
}

func (r repository) docGhiChu(ctx context.Context, id, worker int64, hidden bool) ([]StaffNote, error) {
	rows, err := r.q.DocGhiChu(ctx, sqlcgen.DocGhiChuParams{Column1: id, Column2: worker, Column3: hidden})
	if err != nil {
		return nil, err
	}
	out := make([]StaffNote, 0, len(rows))
	for _, v := range rows {
		x := StaffNote{
			StaffNoteID: v.ID, WorkerPersonID: v.WorkerPersonID, Body: v.Body,
			PersonID: v.PersonID, PersonName: v.PersonName, CreatedAt: v.CreatedAt.Time,
			HiddenByName: textPtr(v.HiddenByName),
		}
		if v.HiddenAt.Valid {
			x.HiddenAt = &v.HiddenAt.Time
		}
		if v.HiddenByPersonID.Valid {
			x.HiddenByPersonID = &v.HiddenByPersonID.Int64
		}
		out = append(out, x)
	}
	return out, nil
}

func (r repository) ghiChu(ctx context.Context, id int64) (StaffNote, error) {
	rows, err := r.docGhiChu(ctx, id, 0, true)
	if err != nil {
		return StaffNote{}, err
	}
	if len(rows) == 0 {
		return StaffNote{}, apierr.Error{Code: apierr.CodeStaffNoteNotFound}
	}
	return rows[0], nil
}

func (r repository) docTram(ctx context.Context, worker int64) ([]StaffStations, error) {
	rows, err := r.q.DocTram(ctx, worker)
	if err != nil {
		return nil, err
	}
	out := make([]StaffStations, 0, len(rows))
	for _, row := range rows {
		x := StaffStations{PersonID: row.ID, DisplayName: row.DisplayName, StationCodes: []string{}}
		for _, ma := range CacTram {
			if slices.Contains(row.StationCodes, ma) {
				x.StationCodes = append(x.StationCodes, ma)
			}
		}
		out = append(out, x)
	}
	return out, nil
}

func (r repository) themTram(ctx context.Context, worker int64, tram string) error {
	return r.q.ThemTram(ctx, sqlcgen.ThemTramParams{WorkerPersonID: worker, StationCode: tram})
}

func (r repository) boTram(ctx context.Context, worker int64, tram string) error {
	return r.q.BoTram(ctx, sqlcgen.BoTramParams{WorkerPersonID: worker, StationCode: tram})
}
