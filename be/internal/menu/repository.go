package menu

import (
	"context"
	"encoding/json"
	"errors"
	"slices"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/menu/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// repository chạy câu của menu qua code sqlc sinh, trên giao dịch service nhận từ authz.Run;
// không mở, không commit giao dịch (QC-13).
type repository struct {
	q *sqlcgen.Queries
}

func newRepository(tx pgx.Tx) repository {
	return repository{q: sqlcgen.New(tx)}
}

func (r repository) khaiLyDo(ctx context.Context, lyDo string) error {
	return r.q.KhaiLyDo(ctx, lyDo)
}

func (r repository) khoaThanhPhan(ctx context.Context, id int64) error {
	_, err := r.q.KhoaThanhPhan(ctx, id)
	return err
}

func (r repository) khoaLuaChon(ctx context.Context, id int64) error {
	_, err := r.q.KhoaLuaChon(ctx, id)
	return err
}

func (r repository) timMon(ctx context.Context, id int64) error {
	_, err := r.q.TimMon(ctx, id)
	return err
}

func (r repository) capNhatAnh(ctx context.Context, id int64, code string) error {
	_, err := r.q.CapNhatAnhMon(ctx, sqlcgen.CapNhatAnhMonParams{ID: id, ImageCode: pgtype.Text{String: code, Valid: true}})
	return err
}

func (s *Service) docMaAnh(ctx context.Context, id int64) (*string, error) {
	code, err := sqlcgen.New(s.pool).DocAnhMon(ctx, id)
	if err != nil {
		return nil, err
	}
	if !code.Valid {
		return nil, nil
	}
	return &code.String, nil
}

func (r repository) timThanhPhan(ctx context.Context, id int64) error {
	_, err := r.q.TimThanhPhan(ctx, id)
	return err
}

func (r repository) khoaMonThanhPhan(ctx context.Context, monID, tpID int64) error {
	_, err := r.q.KhoaMonThanhPhan(ctx, sqlcgen.KhoaMonThanhPhanParams{MenuItemID: monID, MenuComponentID: tpID})
	return err
}

func (r repository) khoaMonNgungBan(ctx context.Context, id int64) (sqlcgen.KhoaMonNgungBanRow, error) {
	return r.q.KhoaMonNgungBan(ctx, id)
}

func (r repository) doiGia(ctx context.Context, id, gia int64) (sqlcgen.DoiGiaRow, error) {
	return r.q.DoiGia(ctx, sqlcgen.DoiGiaParams{ID: id, BasePriceVnd: gia})
}

func (r repository) doiPhuThu(ctx context.Context, id, phuThu int64) (sqlcgen.DoiPhuThuRow, error) {
	return r.q.DoiPhuThu(ctx, sqlcgen.DoiPhuThuParams{ID: id, SurchargeVnd: phuThu})
}

func (r repository) suaSoLuong(ctx context.Context, monID, tpID int64, soLuong int32) (sqlcgen.SuaSoLuongRow, error) {
	return r.q.SuaSoLuong(ctx, sqlcgen.SuaSoLuongParams{MenuItemID: monID, MenuComponentID: tpID, Quantity: soLuong})
}

func datMocNgungBan(ctx context.Context, tx pgx.Tx, id int64) (sqlcgen.NgungBanRow, error) {
	return sqlcgen.New(tx).NgungBan(ctx, id)
}

func (r repository) themMon(ctx context.Context, ten string) (Mon, error) {
	row, e := r.q.ThemMon(ctx, ten)
	return Mon{row.ID, row.Name}, e
}
func (r repository) doiTenMon(ctx context.Context, id int64, ten string) (Mon, error) {
	row, e := r.q.DoiTenMon(ctx, sqlcgen.DoiTenMonParams{ID: id, Name: ten})
	return Mon{row.ID, row.Name}, e
}

func (r repository) doiTenLuaChon(ctx context.Context, id int64, ten string) (LuaChonTen, error) {
	row, e := r.q.DoiTenLuaChon(ctx, sqlcgen.DoiTenLuaChonParams{ID: id, Name: ten})
	return LuaChonTen{row.ID, row.Name}, e
}

// --- T-210: topping ---------------------------------------------------------------------------

type LuaChonNhom struct {
	MenuOptionID int64   `json:"menu_option_id"`
	Name         string  `json:"name"`
	SurchargeVnd int64   `json:"surcharge_vnd"`
	IsDefault    bool    `json:"is_default"`
	HiddenAt     *string `json:"hidden_at"`
}

type NhomLuaChon struct {
	OptionGroupID         int64         `json:"option_group_id"`
	Name                  string        `json:"name"`
	ChoosesFilling        bool          `json:"chooses_filling"`
	MenuItemIDs           []int64       `json:"menu_item_ids"`
	PrerequisiteOptionIDs []int64       `json:"prerequisite_option_ids"`
	Options               []LuaChonNhom `json:"options"`
}

func (r repository) docNhom(ctx context.Context) ([]NhomLuaChon, error) {
	raw, err := r.q.DocNhomLuaChon(ctx)
	if err != nil {
		return nil, err
	}
	out := []NhomLuaChon{}
	return out, json.Unmarshal(raw, &out)
}

func (r repository) khoaNhom(ctx context.Context, id int64) error {
	_, err := r.q.KhoaNhom(ctx, id)
	return err
}

func (r repository) khoaLuaChonAn(ctx context.Context, id int64) (sqlcgen.KhoaLuaChonAnRow, error) {
	return r.q.KhoaLuaChonAn(ctx, id)
}

func (r repository) themLuaChon(ctx context.Context, nhom int64, ten string, phuThu int64) (sqlcgen.ThemLuaChonRow, error) {
	return r.q.ThemLuaChon(ctx, sqlcgen.ThemLuaChonParams{OptionGroupID: nhom, Name: ten, SurchargeVnd: phuThu})
}

func (r repository) themDieuKien(ctx context.Context, nhom, luaChon int64) error {
	return r.q.ThemDieuKien(ctx, sqlcgen.ThemDieuKienParams{OptionGroupID: nhom, MenuOptionID: luaChon})
}

// khoaNhomMo khoá nhóm nhận lựa chọn mới và các nhóm nó mở, theo thứ tự mã để hai lần thêm chéo nhau không khoá chết nhau.
// Nhóm chưa có điều kiện nào là nhóm luôn hiện: thêm điều kiện vào đó thì mọi món mất phần chọn ấy, nên từ chối (ADR-190 điểm 3).
func (r repository) khoaNhomMo(ctx context.Context, nhom int64, moNhom []int64) error {
	xep := append([]int64{nhom}, moNhom...)
	slices.Sort(xep)
	if len(slices.Compact(slices.Clone(xep))) != len(xep) {
		return saiO("enables_option_group_ids")
	}
	for _, g := range xep {
		err := r.khoaNhom(ctx, g)
		switch {
		case errors.Is(err, pgx.ErrNoRows) && g != nhom:
			return saiO("enables_option_group_ids")
		case err != nil:
			return khongThay(err, apierr.CodeOptionGroupNotFound)
		}
	}
	if len(moNhom) == 0 {
		return nil
	}
	luonHien, err := r.q.NhomLuonHien(ctx, moNhom)
	if err != nil {
		return err
	}
	if luonHien {
		return saiO("enables_option_group_ids")
	}
	return nil
}

func (r repository) datAnLuaChon(ctx context.Context, id int64, an bool) error {
	_, err := r.q.DatAnLuaChon(ctx, sqlcgen.DatAnLuaChonParams{ID: id, Column2: an})
	return err
}

func (r repository) taoThanhPhanCoTram(ctx context.Context, ten string, gia int64, nhan bool, tram []string) (int64, error) {
	id, err := r.q.ThemThanhPhan(ctx, sqlcgen.ThemThanhPhanParams{Name: ten, BasePriceVnd: gia, TakesFilling: nhan})
	if err != nil {
		return 0, err
	}
	return id, r.ganTram(ctx, id, tram)
}

func (r repository) ganTram(ctx context.Context, tp int64, tram []string) error {
	for _, t := range tram {
		if err := r.q.GanTramThanhPhan(ctx, sqlcgen.GanTramThanhPhanParams{MenuComponentID: tp, StationCode: t}); err != nil {
			return err
		}
	}
	return nil
}

// khoaDungLai khoá thành phần đang có và trả nó có nhận nhân không. Chưa có trạm thì không dùng lại được: bếp sẽ không thấy món.
func (r repository) khoaDungLai(ctx context.Context, id int64, field string) (bool, error) {
	row, err := r.q.KhoaThanhPhanDungLai(ctx, id)
	if err = khongThay(err, apierr.CodeMenuComponentNotFound); err != nil {
		return false, err
	}
	if !row.CoTram {
		return false, saiO(field)
	}
	return row.TakesFilling, nil
}

// phaiCoNhom: món sắp nhận một phần có nhân thì khách phải có chỗ chọn nhân (§4.8 ca 14).
func (r repository) phaiCoNhom(ctx context.Context, mon int64, o string) error {
	co, err := r.q.NhomCuaMon(ctx, mon)
	if err != nil {
		return err
	}
	// Có nhóm Rau thôi chưa đủ: phải là nhóm mang dấu chọn nhân (SMN-17).
	du, err := r.q.CoNhomNhan(ctx, co)
	if err == nil && !du {
		return saiO(o)
	}
	return err
}

// ganNhom gắn các nhóm mới (o là ô của hợp đồng để báo lỗi) vào món đã mang nhóm co. Nhóm không có thật, hay nhóm sẽ không bao giờ hiện, thì từ chối cả lượt.
func (r repository) ganNhom(ctx context.Context, mon int64, co, moi []int64, o string) error {
	xep := slices.Clone(moi)
	slices.Sort(xep)
	for _, g := range xep {
		if err := r.khoaNhom(ctx, g); errors.Is(err, pgx.ErrNoRows) {
			return saiO(o)
		} else if err != nil {
			return err
		}
	}
	thieu, err := r.q.NhomThieuDieuKien(ctx, slices.Concat(co, moi))
	if err != nil {
		return err
	}
	for _, g := range thieu {
		if slices.Contains(moi, g) {
			return saiO(o)
		}
	}
	for _, g := range moi {
		if err := r.q.GanNhomLuaChon(ctx, sqlcgen.GanNhomLuaChonParams{MenuItemID: mon, OptionGroupID: g}); err != nil {
			return err
		}
	}
	return nil
}

func (r repository) ganThanhPhan(ctx context.Context, mon, tp int64, quantity int32) error {
	return r.q.GanThanhPhan(ctx, sqlcgen.GanThanhPhanParams{MenuItemID: mon, MenuComponentID: tp, Quantity: quantity})
}

// xoaMocNgungBan dùng giao dịch của cửa gọi, không mở giao dịch mới (ADR-126).
func xoaMocNgungBan(ctx context.Context, tx pgx.Tx, id int64) (int64, error) {
	return sqlcgen.New(tx).BanLai(ctx, id)
}

func (r repository) khoaMonBanLai(ctx context.Context, id int64) (sqlcgen.KhoaMonBanLaiRow, error) {
	return r.q.KhoaMonBanLai(ctx, id)
}

type phanCuaMon = sqlcgen.ThanhPhanCuaMonRow

func (r repository) rutThanhPhan(ctx context.Context, mon, tp int64) error {
	return r.q.RutThanhPhan(ctx, sqlcgen.RutThanhPhanParams{MenuItemID: mon, MenuComponentID: tp})
}

func (r repository) rutNhom(ctx context.Context, mon, nhom int64) error {
	return r.q.RutNhom(ctx, sqlcgen.RutNhomParams{MenuItemID: mon, OptionGroupID: nhom})
}

func (r repository) rutTram(ctx context.Context, tp int64, tram string) error {
	return r.q.RutTram(ctx, sqlcgen.RutTramParams{MenuComponentID: tp, StationCode: tram})
}
