package nhacnhanh

import (
	"context"
	"encoding/json"

	"banhcuon/be/internal/nhacnhanh/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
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
func (r repository) doc(ctx context.Context) (DanhSach, error) {
	raw, err := r.q.Doc(ctx)
	return docJSON[DanhSach](raw, err)
}
func (r repository) cau(ctx context.Context, id int64) (Cau, error) {
	raw, err := r.q.Cau(ctx, id)
	return docJSON[Cau](raw, err)
}
func (r repository) them(ctx context.Context, body string) (int64, error) { return r.q.Them(ctx, body) }
func (r repository) sua(ctx context.Context, id int64, body string) (int64, error) {
	return r.q.Sua(ctx, sqlcgen.SuaParams{ID: id, Body: body})
}
func (r repository) an(ctx context.Context, id int64) (int64, error) { return r.q.An(ctx, id) }
func (r repository) conHien(ctx context.Context, id int64) (string, error) {
	return r.q.ConHien(ctx, id)
}
func (r repository) luotCu(ctx context.Context, code string) (sqlcgen.LuotCuRow, error) {
	return r.q.LuotCu(ctx, code)
}
func (r repository) themLuot(ctx context.Context, id int64, code string) (int64, error) {
	return r.q.ThemLuot(ctx, sqlcgen.ThemLuotParams{QuickReminderID: id, SubmissionCode: code})
}
func (r repository) nguoiNhan(ctx context.Context) ([]int64, error) { return r.q.NguoiNhan(ctx) }
func (r repository) luot(ctx context.Context, id int64) (LuotGui, error) {
	raw, err := r.q.Luot(ctx, id)
	return docJSON[LuotGui](raw, err)
}
