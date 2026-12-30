package tongquan

import (
	"context"
	"encoding/json"
	"strconv"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"github.com/jackc/pgx/v5"
)

type TheoDoiBan struct {
	TableLabel string        `json:"table_label"`
	ReadAt     time.Time     `json:"read_at"`
	Session    *PhienTheoDoi `json:"session"`
}

type PhienTheoDoi struct {
	Tables          []string        `json:"tables"`
	Items           []ThuCuaBan     `json:"items"`
	Lines           json.RawMessage `json:"lines"`
	LinesTotalVnd   int64           `json:"lines_total_vnd"`
	ServedAmountVnd int64           `json:"served_amount_vnd"`
	PendingLines    json.RawMessage `json:"pending_lines"`
	OrdersAhead     *int64          `json:"orders_ahead"`
	Rounds          []LuotGoi       `json:"rounds"`
	// RatingRef: mã khách giữ để chấm sao cho phiên (T-521, ADR-173 điểm 2); không phải id phiên.
	RatingRef string `json:"rating_ref"`
}

// LuotGoi: ADR-153 điểm 1 — một đơn chưa huỷ của phiên; không mang id đơn, người hay bàn.
type LuotGoi struct {
	RoundNo   int             `json:"round_no"`
	CreatedAt time.Time       `json:"created_at"`
	Status    string          `json:"status"`
	Lines     json.RawMessage `json:"lines"`
	Items     []ThuCuaBan     `json:"items"`
	TotalVnd  int64           `json:"total_vnd"`
}

const luotChoDuyet = "awaiting_counter"

// donCuaPhien: một đơn chưa huỷ của phiên như repository đọc ra.
type donCuaPhien struct {
	TableSessionID int64
	SalesOrderID   int64
	CreatedAt      time.Time
	Approved       bool
	HasPendingJob  bool
	UrgentSince    *time.Time
	Lines          json.RawMessage
	Facts          []dongCuaQuan
	Items          []ThuCuaBan
	TotalVnd       int64
}

// chiaLuot chia đơn (đã xếp theo giờ gửi) về từng phiên và đánh số lượt; trả thêm số lượt theo mã đơn.
func chiaLuot(dons []donCuaPhien) (map[int64][]LuotCuaBan, map[int64]int, error) {
	luot, so := map[int64][]LuotCuaBan{}, make(map[int64]int, len(dons))
	for _, r := range dons {
		status := "kitchen_done"
		switch {
		case !r.Approved:
			status = luotChoDuyet
		case r.HasPendingJob:
			status = "in_kitchen"
		}
		lines, err := ganChoQuan(r.Lines, r.Facts)
		if err != nil {
			return nil, nil, err
		}
		no := len(luot[r.TableSessionID]) + 1
		so[r.SalesOrderID] = no
		luot[r.TableSessionID] = append(luot[r.TableSessionID], LuotCuaBan{SalesOrderID: r.SalesOrderID, RoundNo: no, CreatedAt: r.CreatedAt,
			Status: status, UrgentSince: r.UrgentSince, Lines: lines, Items: r.Items, TotalVnd: r.TotalVnd, dongGoc: r.Lines})
	}
	return luot, so, nil
}

// dongCuaQuan: thứ chỉ bảng quán thấy của một dòng gốc — mã dòng để bớt và đổi dấu mang về, số suất bớt được mà không chạm cái đã ra (VDB-12).
type dongCuaQuan struct {
	OrderLineID        int64 `json:"order_line_id"`
	IsTakeaway         bool  `json:"is_takeaway"`
	UnservedQuantity   int64 `json:"unserved_quantity"`
	UnfinishedQuantity int64 `json:"unfinished_quantity"`
	UniformPortions    bool  `json:"uniform_portions"`
}

// ganChoQuan gắn các trường của dongCuaQuan vào từng dòng gốc; hai mảng cùng thứ tự.
func ganChoQuan(lines json.RawMessage, facts []dongCuaQuan) (json.RawMessage, error) {
	var ds []map[string]json.RawMessage
	if err := json.Unmarshal(lines, &ds); err != nil {
		return nil, err
	}
	for i := range ds {
		f := facts[i]
		ds[i]["order_line_id"] = json.RawMessage(strconv.FormatInt(f.OrderLineID, 10))
		ds[i]["is_takeaway"] = json.RawMessage(strconv.FormatBool(f.IsTakeaway))
		ds[i]["unserved_quantity"] = json.RawMessage(strconv.FormatInt(f.UnservedQuantity, 10))
		ds[i]["unfinished_quantity"] = json.RawMessage(strconv.FormatInt(f.UnfinishedQuantity, 10))
		ds[i]["uniform_portions"] = json.RawMessage(strconv.FormatBool(f.UniformPortions))
	}
	return json.Marshal(ds)
}

// luotKhach chiếu lượt của bảng quán sang điện thoại khách, và nối dòng các lượt chưa duyệt thành pending_lines (cùng hình lines, rỗng là []).
func luotKhach(luot []LuotCuaBan) ([]LuotGoi, json.RawMessage, error) {
	out, cho := make([]LuotGoi, 0, len(luot)), []json.RawMessage{}
	for _, r := range luot {
		if r.Status == luotChoDuyet {
			var ds []json.RawMessage
			if err := json.Unmarshal(r.dongGoc, &ds); err != nil {
				return nil, nil, err
			}
			cho = append(cho, ds...)
		}
		out = append(out, LuotGoi{RoundNo: r.RoundNo, CreatedAt: r.CreatedAt, Status: r.Status, Lines: r.dongGoc, Items: r.Items, TotalVnd: r.TotalVnd})
	}
	pending, err := json.Marshal(cho)
	return out, pending, err
}

// luotTruoc: ADR-188 điểm 3 — số đơn đứng trước lượt đầu tiên của phiên trong hàng chờ chung; nil khi phiên không có đơn nào trong hàng.
func luotTruoc(hang []MucHang, phien int64) *int64 {
	for i, h := range hang {
		if h.TableSessionID != nil && *h.TableSessionID == phien {
			n := int64(i)
			return &n
		}
	}
	return nil
}

// TheoDoi chỉ đọc; mã hiện hành là lối vào công khai, không cần danh tính.
func (s *Service) TheoDoi(ctx context.Context, code string) (out TheoDoiBan, err error) {
	err = postgres.InTx(ctx, s.pool, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		ngay, e := newRepository(tx).ngay(ctx, moc)
		if e != nil {
			return e
		}
		out, e = theoDoi(ctx, tx, ngay, code)
		return e
	})
	return
}

// ADR-148: lấy chính docBang rồi chỉ chiếu các trường công khai của phiên chứa bàn.
func theoDoi(ctx context.Context, tx pgx.Tx, ngay, code string) (TheoDoiBan, error) {
	seat, err := authz.CurrentTable(ctx, tx, code)
	if err != nil {
		return TheoDoiBan{}, err
	}
	bang, err := docBang(ctx, tx, ngay)
	if err != nil {
		return TheoDoiBan{}, err
	}
	out := TheoDoiBan{TableLabel: seat.Label, ReadAt: bang.ReadAt}
	for _, phien := range bang.Sessions {
		for _, ban := range phien.Tables {
			if ban.DiningTableID != seat.DiningTableID {
				continue
			}
			repo := newRepository(tx)
			rounds, pending, err := luotKhach(phien.Rounds)
			if err != nil {
				return out, err
			}
			ref, err := repo.maCham(ctx, phien.TableSessionID)
			if err != nil {
				return out, err
			}
			labels := make([]string, 0, len(phien.Tables))
			for _, b := range phien.Tables {
				labels = append(labels, b.Label)
			}
			out.Session = &PhienTheoDoi{
				Tables: labels, Items: phien.Items, Lines: phien.Lines,
				LinesTotalVnd: phien.LinesTotalVnd, ServedAmountVnd: phien.ServedAmountVnd,
				PendingLines: pending, OrdersAhead: luotTruoc(bang.Queue, phien.TableSessionID), Rounds: rounds, RatingRef: ref,
			}
			return out, nil
		}
	}
	return out, nil
}
