package combo

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/combo/internal/sqlcgen"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func (r repository) them(ctx context.Context, ten string, gia int64) (int64, error) {
	return r.q.Them(ctx, sqlcgen.ThemParams{Name: ten, PriceVnd: gia})
}
func (r repository) themMon(ctx context.Context, id int64, item ThanhPhan) error {
	return r.q.ThemMon(ctx, sqlcgen.ThemMonParams{MenuComboID: id, MenuItemID: item.MenuItemID, Quantity: item.Quantity})
}
func (r repository) doiGia(ctx context.Context, id, gia int64) error {
	return r.q.DoiGia(ctx, sqlcgen.DoiGiaParams{ID: id, PriceVnd: gia})
}
func (r repository) capNhatTen(ctx context.Context, id int64, ten string) error {
	return r.q.CapNhatTenCombo(ctx, sqlcgen.CapNhatTenComboParams{ID: id, Name: ten})
}
func (r repository) suaSoLuong(ctx context.Context, comboID, itemID int64, soLuong int32) error {
	return r.q.SuaSoLuongCombo(ctx, sqlcgen.SuaSoLuongComboParams{MenuComboID: comboID, MenuItemID: itemID, Quantity: soLuong})
}
func (r repository) rutMon(ctx context.Context, comboID, itemID int64) error {
	return r.q.RutMonCombo(ctx, sqlcgen.RutMonComboParams{MenuComboID: comboID, MenuItemID: itemID})
}
func (r repository) datAn(ctx context.Context, id int64, an bool) error {
	return r.q.DatAn(ctx, sqlcgen.DatAnParams{ID: id, Column2: an})
}
func (r repository) kiemMon(ctx context.Context, id int64, i int) error {
	ngung, e := r.q.KhoaMon(ctx, id)
	field := fmt.Sprintf("items[%d].menu_item_id", i)
	if errors.Is(e, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodeMenuItemNotFound, Field: field}
	}
	if e != nil {
		return e
	}
	if ngung.Valid {
		return apierr.Error{Code: apierr.CodeMenuItemDiscontinued, Field: field}
	}
	return nil
}

// khoaDoc khoá dòng rồi nói đang ẩn hay không; khoa từ chối luôn khi đang ẩn.
func (r repository) khoaDoc(ctx context.Context, id int64) (dangAn, chuaBan bool, err error) {
	row, e := r.q.Khoa(ctx, id)
	if errors.Is(e, pgx.ErrNoRows) {
		return false, false, apierr.Error{Code: apierr.CodeMenuComboNotFound}
	}
	if e != nil {
		return false, false, e
	}
	return row.HiddenAt.Valid, row.ChuaBan, nil
}

// khoa cho cửa sửa: combo đã ẩn thì từ chối, trừ combo chưa bán lần nào vì nó đang được soạn. Khách chưa thấy nó nên cửa gọi
// cũng không xét giờ bán.
func (r repository) khoa(ctx context.Context, id int64) (chuaBan bool, err error) {
	dangAn, chuaBan, e := r.khoaDoc(ctx, id)
	if e == nil && dangAn && !chuaBan {
		return false, apierr.Error{Code: apierr.CodeMenuComboHidden}
	}
	return chuaBan, e
}
func (r repository) kiemTen(ctx context.Context, ten string, id int64) error {
	trung, e := r.q.TrungTen(ctx, sqlcgen.TrungTenParams{Name: ten, Column2: id})
	if e == nil && trung {
		return apierr.Error{Code: apierr.CodeMenuComboNameTaken}
	}
	return e
}

// Một câu đọc giữ combo và các thành phần trên cùng ảnh dữ liệu.
func (r repository) doc(ctx context.Context, id int64, kemAn bool) (out DanhSach, err error) {
	raw, err := r.q.Doc(ctx, sqlcgen.DocParams{Column1: id, Column2: kemAn})
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(raw, &out)
	return
}
func (r repository) goiYMuc(ctx context.Context) (out GoiYMuc, err error) {
	raw, err := r.q.GoiYMuc(ctx)
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(raw, &out)
	return
}
func (r repository) docMenuCombo(ctx context.Context, id int64) (MenuCombo, error) {
	out, e := r.doc(ctx, id, true)
	if e != nil {
		return MenuCombo{}, e
	}
	if len(out.Combos) == 0 {
		return MenuCombo{}, apierr.Error{Code: apierr.CodeMenuComboNotFound}
	}
	return out.Combos[0], nil
}

// datMuc kiểm một cặp món · lựa chọn của combo rồi thêm mức mới hay đổi mức cũ; mức không đổi thì không ghi.
func (r repository) datMuc(ctx context.Context, id int64, i int, m MucDat) error {
	ci, e := r.q.TimMonCombo(ctx, sqlcgen.TimMonComboParams{MenuComboID: id, MenuItemID: m.MenuItemID})
	if errors.Is(e, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodeMenuComboItemNotFound, Field: fmt.Sprintf("surcharges[%d].menu_item_id", i)}
	}
	if e != nil {
		return e
	}
	k, e := r.q.KiemLuaChon(ctx, sqlcgen.KiemLuaChonParams{Column1: m.MenuOptionID, Column2: ci})
	if e != nil {
		return e
	}
	field := fmt.Sprintf("surcharges[%d].menu_option_id", i)
	if !k.Co {
		return apierr.Error{Code: apierr.CodeMenuOptionNotFound, Field: field}
	}
	if !k.Thuoc {
		return apierr.Error{Code: apierr.CodeOptionCombinationInvalid, Field: field}
	}
	cu, e := r.q.KhoaMuc(ctx, sqlcgen.KhoaMucParams{MenuComboItemID: ci, MenuOptionID: m.MenuOptionID})
	if errors.Is(e, pgx.ErrNoRows) {
		return r.q.ThemMuc(ctx, sqlcgen.ThemMucParams{MenuComboItemID: ci, MenuOptionID: m.MenuOptionID, SurchargeVnd: m.SurchargeVND})
	}
	if e != nil || cu.SurchargeVnd == m.SurchargeVND {
		return e
	}
	return r.q.DoiMuc(ctx, sqlcgen.DoiMucParams{ID: cu.ID, SurchargeVnd: m.SurchargeVND})
}

func (r repository) capNhatAnh(ctx context.Context, id int64, code string) error {
	return r.q.CapNhatAnhCombo(ctx, sqlcgen.CapNhatAnhComboParams{ID: id, ImageCode: pgtype.Text{String: code, Valid: true}})
}

// docMaAnh đọc khoá ảnh ngoài giao dịch; nil khi combo chưa có ảnh tải lên.
func (s *Service) docMaAnh(ctx context.Context, id int64) (*string, error) {
	code, err := sqlcgen.New(s.pool).DocAnhCombo(ctx, id)
	if err != nil || !code.Valid {
		return nil, err
	}
	return &code.String, nil
}
func (r repository) giuGia(ctx context.Context, id, hoanTac int64) (int64, error) {
	return r.q.GiuGia(ctx, sqlcgen.GiuGiaParams{MenuComboID: id, Column2: hoanTac})
}
func (r repository) timGiuGia(ctx context.Context, id, lan int64) (sqlcgen.TimGiuGiaRow, error) {
	return r.q.TimGiuGia(ctx, sqlcgen.TimGiuGiaParams{Column1: id, Column2: lan})
}
