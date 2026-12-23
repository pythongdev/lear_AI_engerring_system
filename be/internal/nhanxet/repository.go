package nhanxet

import (
	"context"
	"encoding/json"
	"time"

	"banhcuon/be/internal/nhanxet/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// repository nhận giao dịch của bên gọi; chỉ gọi code sqlc sinh (QC-13).
type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func docJSON[T any](raw []byte, err error) (out T, e error) {
	if err != nil {
		return out, err
	}
	return out, json.Unmarshal(raw, &out)
}

func moc(t time.Time) pgtype.Timestamptz { return pgtype.Timestamptz{Time: t, Valid: true} }

func (r repository) khaiLyDo(ctx context.Context, reason string) error {
	return r.q.KhaiLyDo(ctx, reason)
}
func (r repository) ngay(ctx context.Context, t time.Time) (string, error) {
	return r.q.Ngay(ctx, moc(t))
}
func (r repository) han(ctx context.Context, phienID int64, bayGio time.Time) (dong, cungNgay bool, err error) {
	row, err := r.q.Han(ctx, sqlcgen.HanParams{ID: phienID, Column2: moc(bayGio)})
	return row.IsClosed.Bool, row.CungNgay, err
}
func (r repository) phienTheoMa(ctx context.Context, ref string) (int64, error) {
	return r.q.PhienTheoMa(ctx, ref)
}
func (r repository) coPhien(ctx context.Context, id int64) (bool, error) { return r.q.CoPhien(ctx, id) }
func (r repository) saoCuaMay(ctx context.Context, phienID int64, may string) (int32, error) {
	return r.q.SaoCuaMay(ctx, sqlcgen.SaoCuaMayParams{TableSessionID: phienID, DeviceKey: may})
}
func (r repository) laChu(ctx context.Context, personID int64) (bool, error) {
	return r.q.LaChu(ctx, personID)
}
func (r repository) khoaMay(ctx context.Context, phienID int64, may string) error {
	return r.q.KhoaMay(ctx, sqlcgen.KhoaMayParams{Column1: phienID, Column2: may})
}
func (r repository) thay(ctx context.Context, phienID int64, may string) (int64, error) {
	return r.q.Thay(ctx, sqlcgen.ThayParams{TableSessionID: phienID, DeviceKey: may})
}
func (r repository) cham(ctx context.Context, phienID int64, may string, sao int) (LuotSao, error) {
	row, err := r.q.Cham(ctx, sqlcgen.ChamParams{TableSessionID: phienID, DeviceKey: may, Stars: int32(sao)})
	return LuotSao{Stars: int(row.Stars), CreatedAt: row.CreatedAt.Time}, err
}
func (r repository) ghi(ctx context.Context, phienID int64, body string) (int64, error) {
	return r.q.Ghi(ctx, sqlcgen.GhiParams{TableSessionID: phienID, Body: body})
}
func (r repository) ghiChu(ctx context.Context, id int64) (GhiChu, error) {
	raw, err := r.q.GhiChu(ctx, id)
	return docJSON[GhiChu](raw, err)
}
func (r repository) sao(ctx context.Context, id int64) (SaoDoc, error) {
	raw, err := r.q.Sao(ctx, id)
	return docJSON[SaoDoc](raw, err)
}
func (r repository) trangThaiSao(ctx context.Context, id int64) (bool, error) {
	return r.q.TrangThaiSao(ctx, id)
}
func (r repository) anSao(ctx context.Context, id int64, lyDo string) (int64, error) {
	return r.q.AnSao(ctx, sqlcgen.AnSaoParams{ID: id, HiddenReason: pgtype.Text{String: lyDo, Valid: true}})
}
func (r repository) trangThaiGhiChu(ctx context.Context, id int64) (bool, error) {
	return r.q.TrangThaiGhiChu(ctx, id)
}
func (r repository) anGhiChu(ctx context.Context, id int64, lyDo string) (int64, error) {
	return r.q.AnGhiChu(ctx, sqlcgen.AnGhiChuParams{ID: id, HiddenReason: pgtype.Text{String: lyDo, Valid: true}})
}
func (r repository) doc(ctx context.Context, ngay string, chuQuan bool) (NhanXetNgay, error) {
	raw, err := r.q.Doc(ctx, sqlcgen.DocParams{Column1: ngay, Column2: chuQuan})
	return docJSON[NhanXetNgay](raw, err)
}
func (r repository) cuaToi(ctx context.Context, ngay string, personID int64) (GhiChuCuaToi, error) {
	raw, err := r.q.CuaToi(ctx, sqlcgen.CuaToiParams{Column1: ngay, PersonID: personID})
	return docJSON[GhiChuCuaToi](raw, err)
}
