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

// oDem là tổng đơn của một ô nửa giờ trong một ngày mẫu; service không đụng kiểu sqlc sinh (QC-13).
type oDem struct {
	Ngay  string
	OGio  int32
	SoDon int64
}

func (r repository) doc(ctx context.Context, saleDate string) ([]oDem, error) {
	rows, err := r.q.DocNhipNgay(ctx, saleDate)
	out := make([]oDem, 0, len(rows))
	for _, row := range rows {
		out = append(out, oDem{Ngay: row.Ngay, OGio: row.OGio, SoDon: row.SoDon})
	}
	return out, err
}
