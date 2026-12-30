package menu

// SMN-17 (ADR-190 điểm 11): gỡ được thứ gắn nhầm. Ba cửa đều nhận đích cần tới, không nhận lệnh từng bước: đặt lại đúng thứ đang có
// là không đổi gì, nên bấm hai lần hay hai người cùng gỡ một thứ vẫn ra một kết quả. Thứ không được nêu tên thì giữ nguyên.

import (
	"cmp"
	"context"
	"fmt"
	"slices"
	"strings"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

var GoThanhPhan = authz.Door{Code: "menu/go_thanh_phan", Need: authz.NeedOwner}
var GoNhom = authz.Door{Code: "menu/go_nhom", Need: authz.NeedOwner}
var GoTram = authz.Door{Code: "menu/go_tram", Need: authz.NeedOwner}

// SoPhan: 0 là gỡ, thành phần món chưa có là thêm, còn lại là đổi số lượng.
type SoPhan struct {
	MenuComponentID int64  `json:"menu_component_id"`
	Quantity        *int32 `json:"quantity"`
}
type SuatCuaMon struct {
	MenuItemID int64    `json:"menu_item_id"`
	Components []SoPhan `json:"components"`
}

// DatThanhPhan đổi số lượng, thêm thành phần có sẵn và gỡ trong một giao dịch, một lý do (A5). Món phải còn ít nhất một thành phần.
func (s *Service) DatThanhPhan(ctx context.Context, nguoi, mon int64, cac []SoPhan, lyDo string) (out SuatCuaMon, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GoThanhPhan, func(tx pgx.Tx) error {
		r := newRepository(tx)
		ngung, e := r.khoaMonNgungBan(ctx, mon)
		if e != nil {
			return khongThay(e, apierr.CodeMenuItemNotFound)
		}
		dang, e := r.q.ThanhPhanCuaMon(ctx, mon)
		if e != nil {
			return e
		}
		if e = r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		// Khoá và kiểm hết rồi mới ghi, gỡ trước thêm sau: ba lượt ghi liền nhau, không lượt nào đợi khoá ở giữa. Đơn đặt trúng lúc lưu
		// vì thế không bao giờ trả cả thứ cũ lẫn thứ mới. Gỡ nhiều thứ thì mỗi thứ một mốc, cách nhau vài mili giây.
		con, nhanMoi := len(dang), -1
		var bot, sua, them []SoPhan
		// Khoá theo mã tăng dần: hai món cùng thêm hai thành phần chung không khoá chéo nhau.
		thuTu := make([]int, len(cac))
		for i := range thuTu {
			thuTu[i] = i
		}
		slices.SortFunc(thuTu, func(a, b int) int { return cmp.Compare(cac[a].MenuComponentID, cac[b].MenuComponentID) })
		for _, i := range thuTu {
			x := cac[i]
			o := slices.IndexFunc(dang, func(d phanCuaMon) bool { return d.MenuComponentID == x.MenuComponentID })
			switch {
			case o >= 0 && *x.Quantity == 0:
				con--
				bot = append(bot, x)
			case o >= 0 && *x.Quantity != dang[o].Quantity:
				sua = append(sua, x)
			case o < 0 && *x.Quantity > 0:
				if ngung.DaNgung && !ngung.ChuaBan {
					return apierr.Error{Code: apierr.CodeMenuItemDiscontinued}
				}
				nhan, e := r.khoaDungLai(ctx, x.MenuComponentID, fmt.Sprintf("components[%d].menu_component_id", i))
				if e != nil {
					return e
				}
				if nhan {
					nhanMoi = i
				}
				con++
				them = append(them, x)
			}
		}
		if con == 0 {
			return apierr.Error{Code: apierr.CodeMenuItemNeedsComponent}
		}
		if nhanMoi >= 0 {
			if e = r.phaiCoNhom(ctx, mon, fmt.Sprintf("components[%d].menu_component_id", nhanMoi)); e != nil {
				return e
			}
		}
		for _, x := range bot {
			if e = r.rutThanhPhan(ctx, mon, x.MenuComponentID); e != nil {
				return e
			}
		}
		for _, x := range sua {
			if _, e = r.suaSoLuong(ctx, mon, x.MenuComponentID, *x.Quantity); e != nil {
				return e
			}
		}
		for _, x := range them {
			if e = r.ganThanhPhan(ctx, mon, x.MenuComponentID, *x.Quantity); e != nil {
				return e
			}
		}
		sau, e := r.q.ThanhPhanCuaMon(ctx, mon)
		out = SuatCuaMon{MenuItemID: mon, Components: make([]SoPhan, len(sau))}
		for i, x := range sau {
			out.Components[i] = SoPhan{MenuComponentID: x.MenuComponentID, Quantity: &x.Quantity}
		}
		return e
	})
	return
}

// DatNhom gắn và gỡ nhóm lựa chọn trong một lần lưu. Món còn phần nhận nhân thì phải giữ nhóm chọn nhân; gỡ nhóm mở ra nhóm khác
// thì nhóm kia sẽ không bao giờ hiện, nên phải gỡ cả hai cùng lúc.
func (s *Service) DatNhom(ctx context.Context, nguoi, mon int64, gan, bo []int64, lyDo string) (out NhomCuaMon, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GoNhom, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, e := r.khoaMonNgungBan(ctx, mon); e != nil {
			return khongThay(e, apierr.CodeMenuItemNotFound)
		}
		co, e := r.q.NhomCuaMon(ctx, mon)
		if e != nil {
			return e
		}
		thieuTruoc, e := r.q.NhomThieuDieuKien(ctx, co)
		if e != nil {
			return e
		}
		if e = r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		var con []int64
		for _, g := range co {
			if !slices.Contains(bo, g) {
				con = append(con, g)
				continue
			}
			if e = r.rutNhom(ctx, mon, g); e != nil {
				return e
			}
		}
		moi := slices.DeleteFunc(slices.Clone(gan), func(g int64) bool { return slices.Contains(con, g) })
		if e = r.ganNhom(ctx, mon, con, moi, "attach"); e != nil {
			return e
		}
		con = append(con, moi...)
		if len(con) < len(co)+len(moi) { // có gỡ thật
			thieu, e := r.q.NhomThieuDieuKien(ctx, con)
			if e != nil {
				return e
			}
			for _, g := range thieu {
				if !slices.Contains(thieuTruoc, g) {
					return apierr.Error{Code: apierr.CodeMenuItemNeedsOptionGroup}
				}
			}
			tp, e := r.q.ThanhPhanCuaMon(ctx, mon)
			if e != nil {
				return e
			}
			if slices.ContainsFunc(tp, func(x phanCuaMon) bool { return x.TakesFilling }) {
				du, e := r.q.CoNhomNhan(ctx, con)
				if e != nil {
					return e
				}
				if !du {
					return apierr.Error{Code: apierr.CodeMenuItemNeedsOptionGroup}
				}
			}
		}
		out.MenuItemID = mon
		if out.OptionGroupIDs, e = r.q.NhomCuaMon(ctx, mon); out.OptionGroupIDs == nil {
			out.OptionGroupIDs = []int64{} // gỡ hết nhóm thì trả [], không trả null
		}
		return e
	})
	return
}

// DatTram gắn và gỡ trạm của một thành phần trong một lần lưu. Trạm cuối cùng thì không gỡ được: bếp sẽ không thấy việc mà tiền vẫn thu.
func (s *Service) DatTram(ctx context.Context, nguoi, tp int64, gan, bo []string, lyDo string) (out TramCuaThanhPhan, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GoTram, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, e := r.q.KhoaThanhPhan(ctx, tp); e != nil {
			return khongThay(e, apierr.CodeMenuComponentNotFound)
		}
		co, e := r.q.TramCuaThanhPhan(ctx, tp)
		if e != nil {
			return e
		}
		if len(co) == 0 {
			if e = r.khongDonDangCho(ctx, tp); e != nil {
				return e
			}
		}
		if e = r.khaiLyDo(ctx, strings.TrimSpace(lyDo)); e != nil {
			return e
		}
		moi := slices.DeleteFunc(slices.Clone(gan), func(t string) bool { return slices.Contains(co, t) })
		if e = r.ganTram(ctx, tp, moi); e != nil {
			return e
		}
		for _, t := range co {
			if slices.Contains(bo, t) {
				if e = r.rutTram(ctx, tp, t); e != nil {
					return e
				}
			}
		}
		out.MenuComponentID = tp
		if out.StationCodes, e = r.q.TramCuaThanhPhan(ctx, tp); e == nil && len(out.StationCodes) == 0 {
			return apierr.Error{Code: apierr.CodeMenuComponentNeedsStation}
		}
		return e
	})
	return
}

// khongDonDangCho: gắn trạm đầu tiên phải đợi tới lúc không đơn dở nào mang thành phần ấy; xem don_dang_mo_chua_co_viec.sql.
func (r repository) khongDonDangCho(ctx context.Context, tp int64) error {
	dangMo, err := r.q.DonDangMoChuaCoViec(ctx, tp)
	if err == nil && dangMo {
		return apierr.Error{Code: apierr.CodeMenuComponentInOpenOrder}
	}
	return err
}
