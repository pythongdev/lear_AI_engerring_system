package ghinhanh

import (
	"context"
	"encoding/json"
	"time"

	"banhcuon/be/internal/ghinhanh/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func docJSON[T any](raw []byte, err error) (out T, e error) {
	if err != nil {
		return out, err
	}
	return out, json.Unmarshal(raw, &out)
}
func (r repository) khaiLyDo(ctx context.Context, reason string) error {
	return r.q.KhaiLyDo(ctx, reason)
}
func (r repository) homNay(ctx context.Context) (time.Time, error) {
	d, err := r.q.HomNay(ctx)
	return d.Time, err
}
func (r repository) doc(ctx context.Context, date time.Time, chiChuaXong bool) (DanhSach, error) {
	raw, err := r.q.Doc(ctx, sqlcgen.DocParams{Column1: pgtype.Date{Time: date, Valid: true}, Column2: chiChuaXong})
	return docJSON[DanhSach](raw, err)
}
func (r repository) ghiChu(ctx context.Context, id int64) (GhiChu, error) {
	raw, err := r.q.GhiChu(ctx, id)
	return docJSON[GhiChu](raw, err)
}
func (r repository) them(ctx context.Context, body string) (int64, error) { return r.q.Them(ctx, body) }
func (r repository) trangThai(ctx context.Context, id int64) (bool, error) {
	return r.q.TrangThai(ctx, id)
}
func (r repository) danhDau(ctx context.Context, id int64, done bool) (int64, error) {
	return r.q.DanhDau(ctx, sqlcgen.DanhDauParams{ID: id, Column2: done})
}
func (r repository) an(ctx context.Context, id int64) (int64, error) { return r.q.An(ctx, id) }
func (r repository) khoaGhiAm(ctx context.Context, id int64) (bool, error) {
	return r.q.KhoaGhiAm(ctx, id)
}
func (r repository) ghiAm(ctx context.Context, id int64, code string, co int) error {
	_, err := r.q.GhiAm(ctx, sqlcgen.GhiAmParams{QuickNoteID: id, FileCode: code, ByteSize: int32(co)})
	return err
}
func (r repository) maGhiAm(ctx context.Context, id int64) (bool, *string, error) {
	row, err := r.q.MaGhiAm(ctx, id)
	if err != nil || !row.FileCode.Valid {
		return row.Dong, nil, err
	}
	return row.Dong, &row.FileCode.String, nil
}
