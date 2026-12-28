package dinhky

import (
	"context"

	"banhcuon/be/internal/dinhky/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func (r repository) khaiLyDo(ctx context.Context, lyDo string) error { return r.q.KhaiLyDo(ctx, lyDo) }

func (r repository) doc(ctx context.Context, id int64) ([]Viec, error) {
	rows, err := r.q.Doc(ctx, id)
	out := make([]Viec, 0, len(rows))
	for _, x := range rows {
		v := Viec{ID: x.ID, Name: x.Name, IntervalDays: int64(x.IntervalDays), Status: ChuaGhi}
		if x.CompletionID != 0 {
			lan, cuoi, hen := x.CompletionID, x.LastDoneDate, x.DueDate
			v.LastCompletionID, v.LastDoneDate, v.DueDate = &lan, &cuoi, &hen
			switch qua := -int64(x.DaysLeft); {
			case qua > 0:
				v.Status, v.DaysOverdue = QuaHen, &qua
			case qua == 0:
				v.Status = DenHen
			default:
				v.Status = ChuaToi
			}
		}
		out = append(out, v)
	}
	return out, err
}

func (r repository) mot(ctx context.Context, id int64) (Viec, error) {
	ds, err := r.doc(ctx, id)
	if err != nil {
		return Viec{}, err
	}
	if len(ds) == 0 {
		return Viec{}, khongCo
	}
	return ds[0], nil
}

func (r repository) khoa(ctx context.Context, id int64) (Viec, error) {
	x, err := r.q.KhoaViec(ctx, id)
	return Viec{ID: id, Name: x.Name, IntervalDays: int64(x.IntervalDays)}, err
}

func (r repository) ngayChuaToi(ctx context.Context, ngay string) (bool, error) {
	return r.q.NgayChuaToi(ctx, ngay)
}

func (r repository) them(ctx context.Context, ten string, ngay int32) (int64, error) {
	return r.q.Them(ctx, sqlcgen.ThemParams{Name: ten, IntervalDays: ngay})
}

func (r repository) sua(ctx context.Context, id int64, ten string, ngay int32) error {
	return r.q.Sua(ctx, sqlcgen.SuaParams{ID: id, Name: ten, IntervalDays: ngay})
}

func (r repository) an(ctx context.Context, id int64) error { return r.q.An(ctx, id) }

func (r repository) daLam(ctx context.Context, id int64, ngay string) (int64, error) {
	return r.q.DaLam(ctx, sqlcgen.DaLamParams{RecurringTaskID: id, Column2: ngay})
}

func (r repository) boDaLam(ctx context.Context, id, lan int64) (int64, error) {
	return r.q.BoDaLam(ctx, sqlcgen.BoDaLamParams{RecurringTaskID: id, ID: lan})
}
