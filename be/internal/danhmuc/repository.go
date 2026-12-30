package danhmuc

import (
	"context"
	"encoding/json"
	"errors"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/danhmuc/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository                                 { return repository{sqlcgen.New(tx)} }
func (r repository) them(ctx context.Context, ten string) (int64, error) { return r.q.Them(ctx, ten) }
func (r repository) doiTen(ctx context.Context, id int64, ten string) error {
	return r.q.DoiTen(ctx, sqlcgen.DoiTenParams{ID: id, Name: ten})
}
func (r repository) datAn(ctx context.Context, id int64, an bool) error {
	return r.q.DatAn(ctx, sqlcgen.DatAnParams{ID: id, Column2: an})
}
func (r repository) xep(ctx context.Context, mon, dm int64) error {
	return r.q.Xep(ctx, sqlcgen.XepParams{MenuItemID: mon, MenuCategoryID: dm})
}
func (r repository) chuyen(ctx context.Context, mon, dm int64) error {
	return r.q.Chuyen(ctx, sqlcgen.ChuyenParams{MenuItemID: mon, MenuCategoryID: dm})
}
func (r repository) docXep(ctx context.Context, mon int64) (int64, error) {
	return r.q.DocXep(ctx, mon)
}
func (r repository) khoaDangDung(ctx context.Context) ([]int64, error) { return r.q.KhoaDangDung(ctx) }

// docMonDaXep trả món → danh mục của các danh mục cho trước.
func (r repository) docMonDaXep(ctx context.Context, danhMuc []int64) (map[int64]int64, error) {
	rows, err := r.q.DocMonDaXep(ctx, danhMuc)
	if err != nil {
		return nil, err
	}
	out := make(map[int64]int64, len(rows))
	for _, x := range rows {
		out[x.MenuItemID] = x.MenuCategoryID
	}
	return out, nil
}
func (r repository) xepThuTu(ctx context.Context, danhMuc, mon []int64) error {
	if err := r.q.XepDanhMuc(ctx, danhMuc); err != nil {
		return err
	}
	return r.q.XepCacMon(ctx, mon)
}
func (r repository) khoaMon(ctx context.Context, id int64) error {
	_, e := r.q.KhoaMon(ctx, id)
	if errors.Is(e, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodeMenuItemNotFound}
	}
	return e
}

// khoaDoc khoá dòng rồi nói đang ẩn hay không; khoa từ chối luôn khi đang ẩn.
func (r repository) khoaDoc(ctx context.Context, id int64) (dangAn bool, err error) {
	hidden, e := r.q.Khoa(ctx, id)
	if errors.Is(e, pgx.ErrNoRows) {
		return false, apierr.Error{Code: apierr.CodeMenuCategoryNotFound}
	}
	if e != nil {
		return false, e
	}
	return hidden.Valid, nil
}
func (r repository) khoa(ctx context.Context, id int64) error {
	dangAn, e := r.khoaDoc(ctx, id)
	if e == nil && dangAn {
		return apierr.Error{Code: apierr.CodeMenuCategoryHidden}
	}
	return e
}

// Một câu đọc giữ danh mục và toàn bộ món trên cùng ảnh dữ liệu, kể cả lúc có người chuyển món.
func (r repository) doc(ctx context.Context, id int64, kemAn bool) (out DanhSach, err error) {
	raw, err := r.q.Doc(ctx, sqlcgen.DocParams{Column1: id, Column2: kemAn})
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(raw, &out)
	return
}
func (r repository) docDanhMuc(ctx context.Context, id int64) (DanhMuc, error) {
	out, e := r.doc(ctx, id, true)
	if e != nil {
		return DanhMuc{}, e
	}
	if len(out.Categories) == 0 {
		return DanhMuc{}, apierr.Error{Code: apierr.CodeMenuCategoryNotFound}
	}
	return out.Categories[0], nil
}
