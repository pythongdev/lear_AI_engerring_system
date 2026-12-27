package baihoc

import (
	"context"

	"banhcuon/be/internal/baihoc/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func soHoacNil(x pgtype.Int8) *int64 {
	if !x.Valid {
		return nil
	}
	return &x.Int64
}

func chuHoacNil(x pgtype.Text) *string {
	if !x.Valid {
		return nil
	}
	return &x.String
}

func so(x *int64) pgtype.Int8 {
	if x == nil {
		return pgtype.Int8{}
	}
	return pgtype.Int8{Int64: *x, Valid: true}
}

func (r repository) khaiLyDo(ctx context.Context, reason string) error {
	return r.q.KhaiLyDo(ctx, reason)
}

// doc trả mọi việc chưa ẩn khi id là 0, hoặc đúng một việc.
func (r repository) doc(ctx context.Context, id int64) ([]ViecThu, error) {
	rows, err := r.q.Doc(ctx, id)
	out := make([]ViecThu, 0, len(rows))
	for _, x := range rows {
		v := ViecThu{ID: x.ID, Body: x.Body, StartDate: x.StartDate, MetricCode: x.MetricCode, MenuItemID: soHoacNil(x.MenuItemID), MenuComboID: soHoacNil(x.MenuComboID),
			FixCode: chuHoacNil(x.FixCode), CreatedAt: x.CreatedAt.Time}
		if x.DishName != "" {
			v.DishName = &x.DishName
		}
		out = append(out, v)
	}
	return out, err
}

func (r repository) them(ctx context.Context, p viecMoi) (int64, error) {
	fix := pgtype.Text{}
	if p.FixCode != nil {
		fix = pgtype.Text{String: *p.FixCode, Valid: true}
	}
	return r.q.Them(ctx, sqlcgen.ThemParams{Body: p.Body, MetricCode: p.MetricCode, MenuItemID: so(p.MenuItemID), MenuComboID: so(p.MenuComboID), FixCode: fix, SubmissionCode: p.SubmissionCode})
}

func (r repository) theoDau(ctx context.Context, dau string) (int64, viecMoi, error) {
	x, err := r.q.TheoDau(ctx, dau)
	return x.ID, viecMoi{Body: x.Body, MetricCode: x.MetricCode, MenuItemID: soHoacNil(x.MenuItemID), MenuComboID: soHoacNil(x.MenuComboID), FixCode: chuHoacNil(x.FixCode), SubmissionCode: dau}, err
}

func (r repository) an(ctx context.Context, id int64) (int64, error) { return r.q.An(ctx, id) }
