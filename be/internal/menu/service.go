// Package menu giữ các cửa sửa menu của chủ quán (P3-06, I-011 · I-012 · I-018).
// Giá suất không có cửa sửa: nó là kết quả của gia.Tinh.
package menu

import (
	"cmp"
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/danhmuc"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var DoiGiaThanhPhan = authz.Door{Code: "menu/doi_gia_thanh_phan", Need: authz.NeedOwner}
var DoiPhuThu = authz.Door{Code: "menu/doi_phu_thu", Need: authz.NeedOwner}
var SuaThanhPhan = authz.Door{Code: "menu/sua_thanh_phan", Need: authz.NeedOwner}
var NgungBan = authz.Door{Code: "menu/ngung_ban", Need: authz.NeedOwner}

// Service chạy mỗi cửa trong giao dịch của authz.Run: quyền, khoá dòng, lý do và câu ghi cùng một
// giao dịch (ADR-085). Hình yêu cầu đã được handler kiểm trước khi tới đây.
type Service struct {
	pool *pgxpool.Pool
	kho  string
}

func NewService(pool *pgxpool.Pool) *Service {
	return &Service{pool: pool}
}

type GiaThanhPhan struct {
	MenuComponentID int64
	BasePriceVnd    int64
}

type PhuThu struct {
	MenuOptionID int64
	SurchargeVnd int64
}

type ThanhPhanSuat struct {
	MenuItemID      int64
	MenuComponentID int64
	Quantity        int32
}

type MonNgungBan struct {
	MenuItemID     int64
	DiscontinuedAt string
}

func (s *Service) DoiGiaThanhPhan(ctx context.Context, nguoi, id, gia int64, lyDo string) (GiaThanhPhan, error) {
	var out GiaThanhPhan
	err := authz.Run(ctx, s.pool, nguoi, DoiGiaThanhPhan, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		if err := khongThay(repo.khoaThanhPhan(ctx, id), apierr.CodeMenuComponentNotFound); err != nil {
			return err
		}
		if err := repo.khaiLyDo(ctx, strings.TrimSpace(lyDo)); err != nil {
			return err
		}
		row, err := repo.doiGia(ctx, id, gia)
		out = GiaThanhPhan{MenuComponentID: row.ID, BasePriceVnd: row.BasePriceVnd}
		return err
	})
	return out, err
}

func (s *Service) DoiPhuThu(ctx context.Context, nguoi, id, phuThu int64, lyDo string) (PhuThu, error) {
	var out PhuThu
	err := authz.Run(ctx, s.pool, nguoi, DoiPhuThu, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		if err := khongThay(repo.khoaLuaChon(ctx, id), apierr.CodeMenuOptionNotFound); err != nil {
			return err
		}
		if err := repo.khaiLyDo(ctx, strings.TrimSpace(lyDo)); err != nil {
			return err
		}
		row, err := repo.doiPhuThu(ctx, id, phuThu)
		out = PhuThu{MenuOptionID: row.ID, SurchargeVnd: row.SurchargeVnd}
		return err
	})
	return out, err
}

func (s *Service) SuaThanhPhan(ctx context.Context, nguoi, monID, tpID int64, soLuong int32, lyDo string) (ThanhPhanSuat, error) {
	var out ThanhPhanSuat
	err := authz.Run(ctx, s.pool, nguoi, SuaThanhPhan, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		if err := khongThay(repo.timMon(ctx, monID), apierr.CodeMenuItemNotFound); err != nil {
			return err
		}
		if err := khongThay(repo.timThanhPhan(ctx, tpID), apierr.CodeMenuComponentNotFound); err != nil {
			return err
		}
		if err := khongThay(repo.khoaMonThanhPhan(ctx, monID, tpID), apierr.CodeMenuItemComponentNotFound); err != nil {
			return err
		}
		if err := repo.khaiLyDo(ctx, strings.TrimSpace(lyDo)); err != nil {
			return err
		}
		row, err := repo.suaSoLuong(ctx, monID, tpID, soLuong)
		out = ThanhPhanSuat{MenuItemID: row.MenuItemID, MenuComponentID: row.MenuComponentID, Quantity: row.Quantity}
		return err
	})
	return out, err
}

func (s *Service) NgungBan(ctx context.Context, nguoi, id int64, lyDo string) (MonNgungBan, error) {
	var out MonNgungBan
	err := authz.Run(ctx, s.pool, nguoi, NgungBan, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		daNgung, err := repo.khoaMonNgungBan(ctx, id)
		if err := khongThay(err, apierr.CodeMenuItemNotFound); err != nil {
			return err
		}
		// Đã có mốc thì không ghi đè, kể cả lần thứ hai bắt đầu trước lần thứ nhất hoàn tất.
		if daNgung.DaNgung {
			return apierr.Error{Code: apierr.CodeMenuItemDiscontinued}
		}
		if err := repo.khaiLyDo(ctx, strings.TrimSpace(lyDo)); err != nil {
			return err
		}
		row, err := datMocNgungBan(ctx, tx, id)
		out = MonNgungBan{MenuItemID: row.ID, DiscontinuedAt: row.DiscontinuedAt}
		return err
	})
	return out, err
}

// khongThay đổi "không có dòng" thành mã lỗi của hợp đồng; lỗi khác giữ nguyên.
func khongThay(err error, code apierr.Code) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return apierr.Error{Code: code}
	}
	return err
}

var ThemMon = authz.Door{Code: "menu/them_mon", Need: authz.NeedOwner}
var DoiTenMon = authz.Door{Code: "menu/doi_ten", Need: authz.NeedOwner}

type Mon struct {
	MenuItemID int64  `json:"menu_item_id"`
	Name       string `json:"name"`
}

// ThanhPhanMoi là một thành phần của món mới: dùng lại thứ đang có (MenuComponentID) hoặc tạo mới, không cả hai.
type ThanhPhanMoi struct {
	MenuComponentID *int64   `json:"menu_component_id"`
	Name            string   `json:"name"`
	BasePriceVnd    *int64   `json:"base_price_vnd"`
	TakesFilling    *bool    `json:"takes_filling"`
	StationCodes    []string `json:"station_codes"`
	Quantity        int32    `json:"quantity"`
}

func saiO(field string) error {
	return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field}
}

// ThemMon khai món đủ trong một giao dịch: thành phần mới có trạm, thành phần dùng lại phải đã có trạm, nhóm lựa chọn gắn
// cùng lúc (ADR-190 điểm 2). Có phần nhận nhân mà không nhóm nào đi kèm thì khách không chọn được nhân, nên từ chối.
func (s *Service) ThemMon(ctx context.Context, nguoi int64, ten string, dm int64, cac []ThanhPhanMoi, nhom []int64) (out Mon, err error) {
	// Giữ nguyên tử cả với bên gọi nội bộ, không thể tạo món rỗng.
	if len(cac) == 0 {
		return out, saiO("components")
	}
	err = authz.Run(ctx, s.pool, nguoi, ThemMon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		var e error
		out, e = r.themMon(ctx, ten)
		if e != nil {
			return e
		}
		if e = danhmuc.XepMonMoiTrongGiaoDich(ctx, tx, out.MenuItemID, dm); e != nil {
			return e
		}
		// Khoá thành phần dùng lại theo mã tăng dần: hai món mới dùng chung hai thành phần không khoá chéo nhau.
		var dungLai []int
		for i, tp := range cac {
			if tp.MenuComponentID != nil {
				dungLai = append(dungLai, i)
			}
		}
		slices.SortFunc(dungLai, func(a, b int) int {
			return cmp.Compare(*cac[a].MenuComponentID, *cac[b].MenuComponentID)
		})
		nhanNhan := false
		for _, i := range dungLai {
			nhan, e := r.khoaDungLai(ctx, *cac[i].MenuComponentID, fmt.Sprintf("components[%d].menu_component_id", i))
			if e != nil {
				return e
			}
			nhanNhan = nhanNhan || nhan
		}
		for i, tp := range cac {
			var id int64
			if tp.MenuComponentID != nil {
				id = *tp.MenuComponentID
			} else {
				if tp.BasePriceVnd == nil || tp.TakesFilling == nil {
					return saiO("components")
				}
				if len(tp.StationCodes) == 0 {
					return saiO(fmt.Sprintf("components[%d].station_codes", i))
				}
				nhanNhan = nhanNhan || *tp.TakesFilling
				if id, e = r.taoThanhPhanCoTram(ctx, tp.Name, *tp.BasePriceVnd, *tp.TakesFilling, tp.StationCodes); e != nil {
					return e
				}
			}
			if e = r.ganThanhPhan(ctx, out.MenuItemID, id, tp.Quantity); e != nil {
				return e
			}
		}
		if e = r.ganNhom(ctx, out.MenuItemID, nil, nhom, "option_group_ids"); e != nil || !nhanNhan {
			return e
		}
		return r.phaiCoNhom(ctx, out.MenuItemID, "option_group_ids")
	})
	return
}

type NhomCuaMon struct {
	MenuItemID     int64   `json:"menu_item_id"`
	OptionGroupIDs []int64 `json:"option_group_ids"`
}

// GanNhom gắn thêm nhóm lựa chọn cho món đang có, kể cả món đang ngừng bán; vết nằm trên món (ADR-190 điểm 2).
func (s *Service) GanNhom(ctx context.Context, nguoi, mon int64, nhom []int64, lyDo string) (out NhomCuaMon, err error) {
	err = authz.Run(ctx, s.pool, nguoi, ThemMon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, e := r.khoaMonNgungBan(ctx, mon); e != nil {
			return khongThay(e, apierr.CodeMenuItemNotFound)
		}
		co, e := r.q.NhomCuaMon(ctx, mon)
		if e != nil {
			return e
		}
		if e = r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		if e = r.ganNhom(ctx, mon, co, nhom, "option_group_ids"); e != nil {
			return e
		}
		out = NhomCuaMon{MenuItemID: mon, OptionGroupIDs: append(co, nhom...)}
		return nil
	})
	return
}

type TramCuaThanhPhan struct {
	MenuComponentID int64    `json:"menu_component_id"`
	StationCodes    []string `json:"station_codes"`
}

// GanTram gắn thêm trạm cho thành phần đang có; vết nằm trên thành phần. Đơn đã duyệt giữ việc cũ, đơn duyệt sau mới xuống trạm
// mới. Trạm đầu tiên của một thành phần phải chờ tới lúc không đơn nào đang mở mang nó: xem don_dang_mo_chua_co_viec.sql.
func (s *Service) GanTram(ctx context.Context, nguoi, tp int64, tram []string, lyDo string) (out TramCuaThanhPhan, err error) {
	err = authz.Run(ctx, s.pool, nguoi, ThemMon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		// FOR UPDATE trước: phải chờ lượt đặt món đang giữ khoá ngoại trên thành phần, rồi mới xét đơn dở.
		if _, e := r.q.KhoaThanhPhan(ctx, tp); e != nil {
			return khongThay(e, apierr.CodeMenuComponentNotFound)
		}
		row, e := r.q.KhoaThanhPhanDungLai(ctx, tp)
		if e = khongThay(e, apierr.CodeMenuComponentNotFound); e != nil {
			return e
		}
		if !row.CoTram {
			if e = r.khongDonDangCho(ctx, tp); e != nil {
				return e
			}
		}
		if e = r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		if e = r.ganTram(ctx, tp, tram); e != nil {
			return e
		}
		out.MenuComponentID = tp
		out.StationCodes, e = r.q.TramCuaThanhPhan(ctx, tp)
		return e
	})
	return
}

func (s *Service) DoiTenMon(ctx context.Context, nguoi, id int64, ten, lyDo string) (out Mon, err error) {
	err = authz.Run(ctx, s.pool, nguoi, DoiTenMon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, e := r.khoaMonNgungBan(ctx, id); e != nil {
			return khongThay(e, apierr.CodeMenuItemNotFound)
		}
		if e := r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		var e error
		out, e = r.doiTenMon(ctx, id, ten)
		return e
	})
	return
}

var DoiTenLuaChon = authz.Door{Code: "menu/doi_ten_lua_chon", Need: authz.NeedOwner}

type LuaChonTen struct {
	MenuOptionID int64  `json:"menu_option_id"`
	Name         string `json:"name"`
}

// DoiTenLuaChon: chỉ đổi chữ. Mức cộng, mức trong combo, mặc định theo mã nên đứng yên; đơn cũ giữ tên đã chụp.
func (s *Service) DoiTenLuaChon(ctx context.Context, nguoi, id int64, ten, lyDo string) (out LuaChonTen, err error) {
	err = authz.Run(ctx, s.pool, nguoi, DoiTenLuaChon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := khongThay(r.khoaLuaChon(ctx, id), apierr.CodeMenuOptionNotFound); e != nil {
			return e
		}
		if e := r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		var e error
		out, e = r.doiTenLuaChon(ctx, id, ten)
		return e
	})
	return
}

// --- T-210: topping (master_plan/shop-facts.md §8.9 *QUẢN LÝ TOPPING*) ------------------------

var ThemLuaChon = authz.Door{Code: "menu/them_lua_chon", Need: authz.NeedOwner}

// AnLuaChon là cửa của cả ẩn lẫn bật lại: hai đường gọi, một ô ghi (Gate 1f).
var AnLuaChon = authz.Door{Code: "menu/an_lua_chon", Need: authz.NeedOwner}

type LuaChonMoi struct {
	MenuOptionID  int64  `json:"menu_option_id"`
	OptionGroupID int64  `json:"option_group_id"`
	Name          string `json:"name"`
	SurchargeVnd  int64  `json:"surcharge_vnd"`
}

func (s *Service) DocNhom(ctx context.Context, nguoi int64) (out []NhomLuaChon, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docNhom(ctx)
		return e
	})
	return
}

// ThemLuaChon thêm một lựa chọn không mặc định vào nhóm có sẵn; moNhom là các nhóm chủ quán tích cho lựa chọn mở
// (luật 3 §4.6). Nhóm mở phải là nhóm khác và có thật — sai thì invalid_request trên enables_option_group_ids.
func (s *Service) ThemLuaChon(ctx context.Context, nguoi, nhom int64, ten string, phuThu int64, moNhom []int64) (out LuaChonMoi, err error) {
	err = authz.Run(ctx, s.pool, nguoi, ThemLuaChon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaNhomMo(ctx, nhom, moNhom); e != nil {
			return e
		}
		row, e := r.themLuaChon(ctx, nhom, ten, phuThu)
		if e != nil {
			return e
		}
		for _, g := range moNhom {
			if e := r.themDieuKien(ctx, g, row.ID); e != nil {
				return e
			}
		}
		out = LuaChonMoi{MenuOptionID: row.ID, OptionGroupID: row.OptionGroupID, Name: row.Name, SurchargeVnd: row.SurchargeVnd}
		return nil
	})
	return
}

// AnLuaChon · BoAnLuaChon: lý do bắt buộc, đi qua vết (I-018). Lựa chọn mặc định của nhóm không ẩn được (§8.9, cách đọc).
func (s *Service) AnLuaChon(ctx context.Context, nguoi, id int64, lyDo string) (out PhuThu, err error) {
	return s.doiAn(ctx, nguoi, id, lyDo, true)
}

func (s *Service) BoAnLuaChon(ctx context.Context, nguoi, id int64, lyDo string) (out PhuThu, err error) {
	return s.doiAn(ctx, nguoi, id, lyDo, false)
}

func (s *Service) doiAn(ctx context.Context, nguoi, id int64, lyDo string, an bool) (out PhuThu, err error) {
	err = authz.Run(ctx, s.pool, nguoi, AnLuaChon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		row, e := r.khoaLuaChonAn(ctx, id)
		if e := khongThay(e, apierr.CodeMenuOptionNotFound); e != nil {
			return e
		}
		switch {
		case an && row.DaAn:
			return apierr.Error{Code: apierr.CodeMenuOptionHidden}
		case an && row.IsDefault:
			return apierr.Error{Code: apierr.CodeMenuOptionIsDefault}
		case !an && !row.DaAn:
			return apierr.Error{Code: apierr.CodeMenuOptionNotHidden}
		}
		if e := r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		out = PhuThu{MenuOptionID: id}
		return r.datAnLuaChon(ctx, id, an)
	})
	return
}

// ThemThanhPhanMon dùng cùng cửa ghi ThemMon (ADR-130).
type ThanhPhanGanMoi struct {
	Name         string `json:"name"`
	BasePriceVnd *int64 `json:"base_price_vnd"`
	TakesFilling *bool  `json:"takes_filling"`
	// Một thành phần có thể qua nhiều trạm, như bánh qua tráng rồi gấp (ADR-190 điểm 2).
	StationCodes []string `json:"station_codes"`
}
type GanThanhPhan struct {
	MenuComponentID *int64           `json:"menu_component_id"`
	Component       *ThanhPhanGanMoi `json:"component"`
	Quantity        int32            `json:"quantity"`
	Reason          string           `json:"reason"`
}

func (s *Service) ThemThanhPhanMon(ctx context.Context, nguoi, mon int64, p GanThanhPhan) (out ThanhPhanSuat, err error) {
	err = authz.Run(ctx, s.pool, nguoi, ThemMon, func(tx pgx.Tx) error {
		r := newRepository(tx)
		ngung, e := r.khoaMonNgungBan(ctx, mon)
		if e = khongThay(e, apierr.CodeMenuItemNotFound); e != nil {
			return e
		}
		// Món chưa bán lần nào thì còn đang soạn, sửa được; chỉ món đã từng bán rồi ngừng mới khoá.
		if ngung.DaNgung && !ngung.ChuaBan {
			return apierr.Error{Code: apierr.CodeMenuItemDiscontinued}
		}
		var id int64
		if p.MenuComponentID != nil {
			id = *p.MenuComponentID
			nhan, e := r.khoaDungLai(ctx, id, "menu_component_id")
			if e != nil {
				return e
			}
			if nhan {
				if e = r.phaiCoNhom(ctx, mon, "menu_component_id"); e != nil {
					return e
				}
			}
		} else if *p.Component.TakesFilling {
			if e = r.phaiCoNhom(ctx, mon, "component.takes_filling"); e != nil {
				return e
			}
		}
		if e = r.khaiLyDo(ctx, strings.TrimSpace(p.Reason)); e != nil {
			return e
		}
		if p.Component != nil {
			tp := p.Component
			id, e = r.taoThanhPhanCoTram(ctx, tp.Name, *tp.BasePriceVnd, *tp.TakesFilling, tp.StationCodes)
			if e != nil {
				return e
			}
		}
		if e = r.ganThanhPhan(ctx, mon, id, p.Quantity); e != nil {
			return e
		}
		out = ThanhPhanSuat{MenuItemID: mon, MenuComponentID: id, Quantity: p.Quantity}
		return nil
	})
	return
}

var BanLai = authz.Door{Code: "menu/ban_lai", Need: authz.NeedOwner}
var MocNgungBan = authz.Door{Code: "menu/moc_ngung_ban", Need: authz.NeedCallingDoor}

type MonBanLai struct {
	MenuItemID int64 `json:"menu_item_id"`
}

// BanLai xoá mốc ngừng. Lần đầu tiên là *Bắt đầu bán*: không hỏi lý do, cửa tự khai cho vết (ADR-190 điểm 8); các lần sau bắt buộc
// có lý do. Chỉ biết là lần nào sau khi khoá dòng, nên lý do được xét ở đây chứ không ở handler.
func (s *Service) BanLai(ctx context.Context, nguoi, id int64, lyDo string) (out MonBanLai, err error) {
	lyDo = strings.TrimSpace(lyDo)
	err = authz.Run(ctx, s.pool, nguoi, BanLai, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		daNgung, e := repo.khoaMonBanLai(ctx, id)
		if e := khongThay(e, apierr.CodeMenuItemNotFound); e != nil {
			return e
		}
		if !daNgung.DaNgung {
			return apierr.Error{Code: apierr.CodeMenuItemNotDiscontinued}
		}
		if lyDo == "" {
			if !daNgung.ChuaBan {
				return saiO("reason")
			}
			lyDo = "Bắt đầu bán"
		}
		if e := repo.khaiLyDo(ctx, lyDo); e != nil {
			return e
		}
		out.MenuItemID, e = xoaMocNgungBan(ctx, tx, id)
		return e
	})
	return
}
