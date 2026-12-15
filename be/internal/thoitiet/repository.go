package thoitiet

import (
	"context"
	"encoding/json"
	"time"

	"banhcuon/be/internal/thoitiet/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func (r repository) khaiLyDo(ctx context.Context, reason string) error {
	return r.q.KhaiLyDo(ctx, reason)
}
func (r repository) homNay(ctx context.Context) (time.Time, error) {
	d, err := r.q.HomNay(ctx)
	return d.Time, err
}
func (r repository) ghi(ctx context.Context, date time.Time, o oCo, note *string) error {
	p := sqlcgen.GhiParams{SaleDate: pgtype.Date{Time: date, Valid: true},
		Sunny: o["nang"], Rainy: o["mua"], Cold: o["ret"], Humid: o["nom"], StrongWind: o["gio_to"]}
	if note != nil {
		p.Note = pgtype.Text{String: *note, Valid: true}
	}
	return r.q.Ghi(ctx, p)
}
func (r repository) doc(ctx context.Context, date time.Time) (out Trang, err error) {
	data, err := r.q.Doc(ctx, pgtype.Date{Time: date, Valid: true})
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(data, &out)
	return
}
