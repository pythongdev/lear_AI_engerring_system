package tongquan

import (
	"banhcuon/be/internal/tongquan/internal/sqlcgen"
	"context"
	"encoding/json"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"time"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func (r repository) ngay(ctx context.Context, moc time.Time) (string, error) {
	return r.q.Ngay(ctx, pgtype.Timestamptz{Time: moc, Valid: true})
}

func (r repository) dat(ctx context.Context, ngay string, p ToiThieuInput) (ToiThieu, error) {
	row, err := r.q.DatToiThieu(ctx, sqlcgen.DatToiThieuParams{Column1: ngay, MinimumBanh: p.MinimumBanh, MinimumWorkers: p.MinimumWorkers})
	return ToiThieu{ToiThieuInput: ToiThieuInput{row.MinimumBanh, row.MinimumWorkers}, SaleDate: row.SaleDate, PersonID: row.PersonID, CreatedAt: row.CreatedAt.Time}, err
}

// toiThieu trả nil khi ngày ấy chưa đặt số nào.
func (r repository) toiThieu(ctx context.Context, ngay string) (*ToiThieu, error) {
	rows, err := r.q.ToiThieuCuaNgay(ctx, ngay)
	if err != nil || len(rows) == 0 {
		return nil, err
	}
	row := rows[0]
	return &ToiThieu{ToiThieuInput: ToiThieuInput{row.MinimumBanh, row.MinimumWorkers}, SaleDate: row.SaleDate, PersonID: row.PersonID, CreatedAt: row.CreatedAt.Time}, nil
}

func (r repository) tong(ctx context.Context, ngay string) (out soTong, err error) {
	raw, err := r.q.Tong(ctx, ngay)
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(raw, &out)
	return
}

func (r repository) khai(ctx context.Context, ngay string, count int32) (KhaiNguoi, error) {
	row, err := r.q.KhaiNguoi(ctx, sqlcgen.KhaiNguoiParams{Column1: ngay, WorkerCount: count})
	return KhaiNguoi{ID: row.ID, SaleDate: row.SaleDate, WorkerCount: row.WorkerCount, PersonID: row.PersonID, PersonName: row.PersonName, DeclaredAt: row.DeclaredAt.Time}, err
}

func (r repository) moiNhat(ctx context.Context, ngay string) (*KhaiNguoi, error) {
	rows, err := r.q.NguoiMoiNhat(ctx, ngay)
	if err != nil || len(rows) == 0 {
		return nil, err
	}
	row := rows[0]
	return &KhaiNguoi{ID: row.ID, SaleDate: row.SaleDate, WorkerCount: row.WorkerCount, PersonID: row.PersonID, PersonName: row.PersonName, DeclaredAt: row.DeclaredAt.Time}, nil
}

func (r repository) bang(ctx context.Context, ngay string) (out BangVanHanh, err error) {
	raw, err := r.q.BangVanHanh(ctx, ngay)
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(raw, &out)
	return
}

// mocCacPhien: các mốc của mọi phiên chưa đóng (VH-02, VDB-07); mốc nào không có là nil.
func (r repository) mocCacPhien(ctx context.Context) (map[int64]mocPhien, error) {
	rows, err := r.q.MocCacPhien(ctx)
	out := make(map[int64]mocPhien, len(rows))
	for _, x := range rows {
		out[x.TableSessionID] = mocPhien{openedAt: x.OpenedAt.Time, arrivedAt: moc(x.ArrivedAt),
			firstOrderedAt: moc(x.FirstOrderedAt), awaitingPaymentSince: moc(x.AwaitingPaymentSince)}
	}
	return out, err
}

func (r repository) banChoDon(ctx context.Context) ([]BanChoDon, error) {
	rows, err := r.q.BanChoDon(ctx)
	out := make([]BanChoDon, 0, len(rows))
	for _, x := range rows {
		out = append(out, BanChoDon{DiningTableID: x.DiningTableID, ClosedAt: x.ClosedAt.Time})
	}
	return out, err
}

func moc(t pgtype.Timestamptz) *time.Time {
	if !t.Valid {
		return nil
	}
	return &t.Time
}

// luaChonLichSu: VH-24 — tên lựa chọn đã chụp của các việc đã đem ra trong ngày bán, để ghép vào serve_history.
func (r repository) luaChonLichSu(ctx context.Context, saleDate string) ([]luaChonLichSu, error) {
	rows, err := r.q.LuaChonLichSu(ctx, saleDate)
	out := make([]luaChonLichSu, 0, len(rows))
	for _, x := range rows {
		var comp *int64
		if x.MenuComponentID.Valid {
			comp = &x.MenuComponentID.Int64
		}
		out = append(out, luaChonLichSu{ServedAt: x.ServedAt.Time, PersonID: x.PersonID.Int64, DiningTableID: x.DiningTableID.Int64,
			StationCode: x.StationCode, MenuComponentID: comp, OptionIDs: x.OptionIds,
			OptionGroupName: x.OptionGroupName, OptionName: x.OptionName})
	}
	return out, err
}

// luotCacPhien: ADR-153 điểm 1, VDB-07 — mỗi đơn chưa huỷ của một phiên chưa đóng là một lượt, kèm số đã đặt và đã ra theo từng thứ.
func (r repository) luotCacPhien(ctx context.Context) ([]donCuaPhien, error) {
	rows, err := r.q.LuotCacPhien(ctx)
	if err != nil {
		return nil, err
	}
	mon, err := r.q.MonTungLuot(ctx)
	if err != nil {
		return nil, err
	}
	items := make(map[int64][]ThuCuaBan, len(mon))
	for _, m := range mon {
		var ds []ThuCuaBan
		if err := json.Unmarshal(m.Items, &ds); err != nil {
			return nil, err
		}
		items[m.SalesOrderID] = ds
	}
	out := make([]donCuaPhien, 0, len(rows))
	for _, x := range rows {
		d := donCuaPhien{TableSessionID: x.TableSessionID, SalesOrderID: x.SalesOrderID, CreatedAt: x.CreatedAt.Time, Approved: x.Approved,
			HasPendingJob: x.HasPendingJob, UrgentSince: moc(x.UrgentSince), Lines: json.RawMessage(x.Lines), Items: items[x.SalesOrderID], TotalVnd: x.TotalVnd}
		if err := json.Unmarshal(x.LineFacts, &d.Facts); err != nil {
			return nil, err
		}
		if d.Items == nil {
			d.Items = []ThuCuaBan{}
		}
		out = append(out, d)
	}
	return out, nil
}

// hangChung: VDB-07 — hàng chờ chung của ngày bán, đã xếp; số lượt trong bàn do docBang điền.
func (r repository) hangChung(ctx context.Context, ngay string) ([]MucHang, error) {
	rows, err := r.q.HangChung(ctx, ngay)
	out := make([]MucHang, 0, len(rows))
	for _, x := range rows {
		h := MucHang{SalesOrderID: x.SalesOrderID, ChannelCode: x.ChannelCode, ArrivedAt: x.ArrivedAt.Time, SentAt: x.SentAt.Time, UrgentSince: moc(x.UrgentSince)}
		if x.TableSessionID.Valid {
			h.TableSessionID = &x.TableSessionID.Int64
		}
		out = append(out, h)
	}
	return out, err
}

// luotTruocDon: DKL-02 · ADR-157 — cùng hàng với hangChung, mốc là chính đơn.
func (r repository) luotTruocDon(ctx context.Context, salesOrderID int64, ngay string) (*int64, error) {
	row, err := r.q.LuotTruocDon(ctx, sqlcgen.LuotTruocDonParams{Column1: salesOrderID, Column2: ngay})
	if err != nil || !row.HasAnchor {
		return nil, err
	}
	return &row.OrdersAhead, nil
}

// maCham: mã chấm sao của phiên (T-521, ADR-173 điểm 2).
func (r repository) maCham(ctx context.Context, sessionID int64) (string, error) {
	return r.q.MaCham(ctx, sessionID)
}

// Ba nguồn riêng của đề xuất theo ngày (TQ3-11).
func (r repository) banCho(ctx context.Context) ([]BanCho, error) {
	rows, err := r.q.BanCho(ctx)
	out := make([]BanCho, 0, len(rows))
	for _, x := range rows {
		out = append(out, BanCho{TableSessionID: x.TableSessionID, TableLabels: x.TableLabels, tu: x.ChoTu.Time})
	}
	return out, err
}

func (r repository) donGiaoChuaDi(ctx context.Context, ngay string) (int64, error) {
	return r.q.DonGiaoChuaDi(ctx, ngay)
}

func (r repository) baoNghi(ctx context.Context, ngay string) ([]NguoiNghi, error) {
	rows, err := r.q.BaoNghiCuaNgay(ctx, ngay)
	out := make([]NguoiNghi, 0, len(rows))
	for _, x := range rows {
		out = append(out, NguoiNghi{PersonID: x.PersonID, DisplayName: x.DisplayName})
	}
	return out, err
}

// botMon: ngay rỗng là của mọi phiên chưa đóng (VDB-12, ADR-191 điểm 10).
func (r repository) botMon(ctx context.Context, ngay string) ([]LanBot, error) {
	rows, err := r.q.BotMon(ctx, ngay)
	out := make([]LanBot, 0, len(rows))
	for _, x := range rows {
		out = append(out, LanBot{OrderLineCutID: x.ID, TableSessionID: x.TableSessionID, SalesOrderID: x.SalesOrderID, TableLabels: x.TableLabels,
			ItemName: x.ItemName, Quantity: x.Quantity, ServedQuantity: x.ServedQuantity, Reason: x.Reason, PersonName: x.PersonName, CutAt: x.CreatedAt.Time})
	}
	return out, err
}
