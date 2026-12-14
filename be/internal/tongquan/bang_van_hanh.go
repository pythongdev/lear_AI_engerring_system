package tongquan

import (
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/phien"
	"context"
	"encoding/json"
	"github.com/jackc/pgx/v5"
	"slices"
	"time"
)

type BangVanHanh struct {
	SaleDate     string     `json:"sale_date"`
	ReadAt       time.Time  `json:"read_at"`
	Sessions     []PhienBan `json:"sessions"`
	EmptyTables  []BanTrong `json:"empty_tables"`
	ServeHistory []LanDemRa `json:"serve_history"`
}

type PhienBan struct {
	TableSessionID  int64           `json:"table_session_id"`
	SessionStatus   string          `json:"session_status"`
	ServiceGroup    string          `json:"service_group"`
	Tables          []BanTrong      `json:"tables"`
	OrderTotalVnd   int64           `json:"order_total_vnd"`
	ServedAmountVnd int64           `json:"served_amount_vnd"`
	Items           []ThuCuaBan     `json:"items"`
	Lines           json.RawMessage `json:"lines"`
	LinesTotalVnd   int64           `json:"lines_total_vnd"`
	FirstOrderedAt  *time.Time      `json:"first_ordered_at"`
}

type BanTrong struct {
	DiningTableID int64  `json:"dining_table_id"`
	Label         string `json:"label"`
}

type ThuCuaBan struct {
	MenuComponentID  *int64        `json:"menu_component_id"`
	ComponentName    string        `json:"component_name"`
	FillingOptionIDs []int64       `json:"filling_option_ids"`
	Options          []LuaChonChup `json:"options"`
	ExtraFilling     bool          `json:"extra_filling"`
	Ordered          int64         `json:"ordered"`
	Served           int64         `json:"served"`
	Missing          int64         `json:"missing"`
}

type LuaChonChup struct {
	OptionGroupName string `json:"option_group_name"`
	OptionName      string `json:"option_name"`
}

type LanDemRa struct {
	ServedAt         time.Time     `json:"served_at"`
	PersonID         int64         `json:"person_id"`
	PersonName       string        `json:"person_name"`
	DiningTableID    int64         `json:"dining_table_id"`
	TableLabel       string        `json:"table_label"`
	StationCode      string        `json:"station_code"`
	MenuComponentID  *int64        `json:"menu_component_id"`
	ComponentName    string        `json:"component_name"`
	FillingOptionIDs []int64       `json:"filling_option_ids"`
	Options          []LuaChonChup `json:"options"`
	Quantity         int64         `json:"quantity"`
}

// DocBang kiểm quyền và quy ngày bán trong cùng giao dịch đọc (ADR-124).
func (s *Service) DocBang(ctx context.Context, nguoi int64) (out BangVanHanh, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedCounterOrOwner, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		ngay, e := newRepository(tx).ngay(ctx, moc)
		if e != nil {
			return e
		}
		out, e = docBang(ctx, tx, ngay)
		return e
	})
	return
}

// docBang giữ một nguồn tính tiền phiên: mọi số tiền đơn đi qua phien.TongTien.
func docBang(ctx context.Context, tx pgx.Tx, saleDate string) (BangVanHanh, error) {
	out, err := newRepository(tx).bang(ctx, saleDate)
	if err != nil {
		return out, err
	}
	for i := range out.Sessions {
		out.Sessions[i].OrderTotalVnd, err = phien.TongTien(ctx, tx, out.Sessions[i].TableSessionID)
		if err != nil {
			return out, err
		}
		// VH-02: giờ khách gọi đọc riêng để câu bảng (T-347, so từng byte) không đổi.
		out.Sessions[i].FirstOrderedAt, err = newRepository(tx).gioGoi(ctx, out.Sessions[i].TableSessionID)
		if err != nil {
			return out, err
		}
	}
	// VH-24: tên lựa chọn của từng mục lịch sử đọc riêng, cùng lý do như giờ gọi.
	lc, err := newRepository(tx).luaChonLichSu(ctx, saleDate)
	if err != nil {
		return out, err
	}
	for i := range out.ServeHistory {
		out.ServeHistory[i].Options = ganLuaChon(out.ServeHistory[i], lc)
	}
	return out, nil
}

// ganLuaChon: lựa chọn của mục lịch sử = lựa chọn đã chụp của các việc cùng mốc, người, bàn, trạm, thành phần và có tập
// mã tuỳ chọn của dòng đơn đúng bằng filling_option_ids; mục không nhận nhân có []. Giữ thứ tự câu đọc, bỏ trùng.
// luaChonLichSu: một hàng câu đọc VH-24, repository đổi từ code sinh sang (QC-13: chỉ repository chạm sqlcgen).
type luaChonLichSu struct {
	ServedAt        time.Time
	PersonID        int64
	DiningTableID   int64
	StationCode     string
	MenuComponentID *int64
	OptionIDs       []int64
	OptionGroupName string
	OptionName      string
}

func ganLuaChon(h LanDemRa, rows []luaChonLichSu) []LuaChonChup {
	out := []LuaChonChup{}
	if len(h.FillingOptionIDs) == 0 {
		return out
	}
	for _, r := range rows {
		if !r.ServedAt.Equal(h.ServedAt) || r.PersonID != h.PersonID || r.DiningTableID != h.DiningTableID ||
			r.StationCode != h.StationCode || !slices.Equal(r.OptionIDs, h.FillingOptionIDs) {
			continue
		}
		if (h.MenuComponentID == nil) != (r.MenuComponentID == nil) || (h.MenuComponentID != nil && *h.MenuComponentID != *r.MenuComponentID) {
			continue
		}
		x := LuaChonChup{OptionGroupName: r.OptionGroupName, OptionName: r.OptionName}
		if !slices.Contains(out, x) {
			out = append(out, x)
		}
	}
	return out
}
