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
	// VDB-07 (ADR-188 điểm 3): hàng chờ chung đã xếp, và bàn đã đóng phiên chờ dọn.
	Queue          []MucHang   `json:"queue"`
	CleaningTables []BanChoDon `json:"cleaning_tables"`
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
	// VDB-07: từng lượt và các mốc bắt đầu chờ; mốc nào không có là null.
	Rounds               []LuotCuaBan `json:"rounds"`
	OpenedAt             time.Time    `json:"opened_at"`
	ArrivedAt            *time.Time   `json:"arrived_at"`
	UnservedSince        *time.Time   `json:"unserved_since"`
	AwaitingPaymentSince *time.Time   `json:"awaiting_payment_since"`
	// VDB-12: các lần bớt món của phiên, cũ trước.
	Cuts []LanBot `json:"cuts"`
}

// LuotCuaBan: một đơn chưa huỷ của phiên trên bảng quán. Điện thoại khách nhận bản chiếu LuotGoi của chính lượt này.
type LuotCuaBan struct {
	SalesOrderID int64           `json:"sales_order_id"`
	RoundNo      int             `json:"round_no"`
	CreatedAt    time.Time       `json:"created_at"`
	Status       string          `json:"status"`
	UrgentSince  *time.Time      `json:"urgent_since"`
	Lines        json.RawMessage `json:"lines"`
	Items        []ThuCuaBan     `json:"items"`
	TotalVnd     int64           `json:"total_vnd"`
	// dongGoc: lines chưa gắn is_takeaway, đúng hình lines của phiên, cho điện thoại khách.
	dongGoc json.RawMessage
}

// MucHang: một đơn trong hàng chờ chung; vị trí là thứ tự trong mảng. Đơn ngoài bàn không có phiên và số lượt.
type MucHang struct {
	SalesOrderID   int64      `json:"sales_order_id"`
	ChannelCode    string     `json:"channel_code"`
	TableSessionID *int64     `json:"table_session_id"`
	RoundNo        *int       `json:"round_no"`
	ArrivedAt      time.Time  `json:"arrived_at"`
	SentAt         time.Time  `json:"sent_at"`
	UrgentSince    *time.Time `json:"urgent_since"`
}

type BanChoDon struct {
	DiningTableID int64     `json:"dining_table_id"`
	ClosedAt      time.Time `json:"closed_at"`
}

// LanBot: một lần bớt của một dòng (ADR-191): ai, lúc nào, vì sao, mấy suất và trong đó mấy suất đã đem ra.
type LanBot struct {
	OrderLineCutID int64     `json:"order_line_cut_id"`
	TableSessionID int64     `json:"table_session_id"`
	SalesOrderID   int64     `json:"sales_order_id"`
	TableLabels    []string  `json:"table_labels"`
	ItemName       string    `json:"item_name"`
	Quantity       int32     `json:"quantity"`
	ServedQuantity int32     `json:"served_quantity"`
	Reason         string    `json:"reason"`
	PersonName     string    `json:"person_name"`
	CutAt          time.Time `json:"cut_at"`
}

type SoBotMon struct {
	SaleDate string   `json:"sale_date"`
	Cuts     []LanBot `json:"cuts"`
}

// DocBotMon đọc mọi lần bớt trong một ngày, kể cả của bàn đã đóng.
func (s *Service) DocBotMon(ctx context.Context, nguoi int64, ngay string) (SoBotMon, error) {
	out := SoBotMon{SaleDate: ngay}
	err := authz.Read(ctx, s.pool, nguoi, authz.NeedCounterOrOwner, func(tx pgx.Tx) (e error) {
		out.Cuts, e = newRepository(tx).botMon(ctx, ngay)
		return e
	})
	return out, err
}

type mocPhien struct {
	openedAt                                        time.Time
	arrivedAt, firstOrderedAt, awaitingPaymentSince *time.Time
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
	repo := newRepository(tx)
	out, err := repo.bang(ctx, saleDate)
	if err != nil {
		return out, err
	}
	// Các mốc, lượt và hàng đọc riêng để câu bảng (T-347, so từng byte) không đổi.
	mocs, err := repo.mocCacPhien(ctx)
	if err != nil {
		return out, err
	}
	// Các câu đọc không chung một ảnh: phiên vừa đóng giữa hai câu thì không còn mốc, bỏ khỏi bảng thay vì trả giờ mở rỗng.
	out.Sessions = slices.DeleteFunc(out.Sessions, func(s PhienBan) bool { _, con := mocs[s.TableSessionID]; return !con })
	dons, err := repo.luotCacPhien(ctx)
	if err != nil {
		return out, err
	}
	luot, soLuot, err := chiaLuot(dons)
	if err != nil {
		return out, err
	}
	bot, err := repo.botMon(ctx, "")
	if err != nil {
		return out, err
	}
	for i := range out.Sessions {
		s := &out.Sessions[i]
		s.Cuts = []LanBot{}
		for _, c := range bot {
			if c.TableSessionID == s.TableSessionID {
				s.Cuts = append(s.Cuts, c)
			}
		}
		s.OrderTotalVnd, err = phien.TongTien(ctx, tx, s.TableSessionID)
		if err != nil {
			return out, err
		}
		m := mocs[s.TableSessionID]
		s.OpenedAt, s.ArrivedAt, s.FirstOrderedAt, s.AwaitingPaymentSince = m.openedAt, m.arrivedAt, m.firstOrderedAt, m.awaitingPaymentSince
		s.Rounds = luot[s.TableSessionID]
		if s.Rounds == nil {
			s.Rounds = []LuotCuaBan{}
		}
		s.UnservedSince = choMonTu(s.Rounds)
	}
	if out.Queue, err = repo.hangChung(ctx, saleDate); err != nil {
		return out, err
	}
	for i := range out.Queue {
		if n, ok := soLuot[out.Queue[i].SalesOrderID]; ok {
			out.Queue[i].RoundNo = &n
		}
	}
	if out.CleaningTables, err = repo.banChoDon(ctx); err != nil {
		return out, err
	}
	// VH-24: tên lựa chọn của từng mục lịch sử đọc riêng, cùng lý do như giờ gọi.
	lc, err := repo.luaChonLichSu(ctx, saleDate)
	if err != nil {
		return out, err
	}
	for i := range out.ServeHistory {
		out.ServeHistory[i].Options = ganLuaChon(out.ServeHistory[i], lc)
	}
	return out, nil
}

// choMonTu: giờ gửi của lượt đã duyệt sớm nhất còn thứ chưa ra; nil khi mọi thứ đã ra.
func choMonTu(luot []LuotCuaBan) *time.Time {
	for _, r := range luot {
		if r.Status != luotChoDuyet && slices.ContainsFunc(r.Items, func(i ThuCuaBan) bool { return i.Missing > 0 }) {
			return &r.CreatedAt
		}
	}
	return nil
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
