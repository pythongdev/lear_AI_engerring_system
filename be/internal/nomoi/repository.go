package nomoi

import (
	"context"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/nomoi/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }

func chuHoacNil(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func (r repository) doc(ctx context.Context, id int64) ([]Moi, error) {
	rows, err := r.q.Doc(ctx, id)
	out := make([]Moi, 0, len(rows))
	for _, x := range rows {
		out = append(out, Moi{ID: x.ID, Name: x.Name, Hidden: x.Hidden, Bought: x.DaMua, Paid: x.DaTra, Debt: x.DaMua - x.DaTra, LastBuy: chuHoacNil(x.MuaCuoi), LastPayed: chuHoacNil(x.TraCuoi)})
	}
	return out, err
}

func (r repository) mot(ctx context.Context, id int64) (Moi, error) {
	ds, err := r.doc(ctx, id)
	if err != nil {
		return Moi{}, err
	}
	if len(ds) == 0 {
		return Moi{}, apierr.Error{Code: apierr.CodeSupplierNotFound}
	}
	return ds[0], nil
}

func (r repository) docSo(ctx context.Context, id int64) ([]DongSo, error) {
	rows, err := r.q.DocSo(ctx, pgtype.Int8{Int64: id, Valid: true})
	out := make([]DongSo, 0, len(rows))
	for _, x := range rows {
		d := DongSo{Kind: x.Loai, ID: x.ID, Date: x.Ngay, Amount: x.Tien, Name: chuHoacNil(x.Ten), DocumentNo: chuHoacNil(x.ChungTu)}
		if x.Loai == "payment" {
			d.PaidFromTill = &x.TuKet
		}
		out = append(out, d)
	}
	return out, err
}

func (r repository) khoaMoi(ctx context.Context, id int64) (bool, error) {
	x, err := r.q.KhoaMoi(ctx, id)
	return x.Hidden, err
}

func (r repository) them(ctx context.Context, ten string) (int64, error) {
	return r.q.ThemMoi(ctx, ten)
}

func (r repository) sua(ctx context.Context, id int64, ten string) error {
	return r.q.SuaMoi(ctx, sqlcgen.SuaMoiParams{ID: id, Name: ten})
}

func (r repository) datAn(ctx context.Context, id int64, an bool) error {
	return r.q.AnMoi(ctx, sqlcgen.AnMoiParams{ID: id, Column2: an})
}

func (r repository) ngayChuaToi(ctx context.Context, ngay string) (bool, error) {
	return r.q.NgayChuaToi(ctx, ngay)
}

func (r repository) tra(ctx context.Context, p YeuCauTra) (int64, error) {
	return r.q.TraNo(ctx, sqlcgen.TraNoParams{SupplierID: p.SupplierID, AmountVnd: p.Amount, Column3: p.PaidDate, PaidFromTill: *p.PaidFromTill, SubmissionCode: p.SubmissionCode})
}

func (r repository) theoDau(ctx context.Context, dau string) (lanTraCu, error) {
	x, err := r.q.TheoDau(ctx, dau)
	return lanTraCu{id: x.ID, daXoa: x.DaXoa, gui: YeuCauTra{SupplierID: x.SupplierID, Amount: x.AmountVnd, PaidDate: x.PaidDate, PaidFromTill: &x.PaidFromTill}}, err
}

func (r repository) khoaLanTra(ctx context.Context, id int64) (ngay string, tuKet bool, err error) {
	x, err := r.q.KhoaLanTra(ctx, id)
	return x.PaidDate, x.PaidFromTill, err
}

func (r repository) xoa(ctx context.Context, id int64) error { return r.q.XoaTraNo(ctx, id) }
