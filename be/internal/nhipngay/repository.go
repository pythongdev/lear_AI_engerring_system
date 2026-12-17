package nhipngay

import (
	"context"
	"time"

	"banhcuon/be/internal/nhipngay/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func (r repository) homNay(ctx context.Context) (string, time.Time, error) {
	row, err := r.q.HomNay(ctx)
	return row.HomNay, row.Luc.Time, err
}

func (r repository) doc(ctx context.Context, saleDate string) ([]sqlcgen.DocNhipNgayRow, error) {
	return r.q.DocNhipNgay(ctx, saleDate)
}
