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

// gioGoi: VH-02 — null khi phiên chưa có đơn đã duyệt, chưa huỷ.
func (r repository) gioGoi(ctx context.Context, sessionID int64) (*time.Time, error) {
	moc, err := r.q.GioGoiPhien(ctx, sessionID)
	if err != nil || !moc.Valid {
		return nil, err
	}
	return &moc.Time, nil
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

// luotCuaPhien: ADR-153 điểm 1 — mỗi đơn chưa huỷ của phiên một lượt; dòng chờ duyệt suy từ đây (ADR-148 điểm 4).
func (r repository) luotCuaPhien(ctx context.Context, sessionID int64) ([]donCuaPhien, error) {
	rows, err := r.q.LuotCuaPhien(ctx, pgtype.Int8{Int64: sessionID, Valid: true})
	out := make([]donCuaPhien, 0, len(rows))
	for _, x := range rows {
		out = append(out, donCuaPhien{CreatedAt: x.CreatedAt.Time, Approved: x.Approved,
			HasPendingJob: x.HasPendingJob, Lines: json.RawMessage(x.Lines), TotalVnd: x.TotalVnd})
	}
	return out, err
}

func (r repository) luotTruoc(ctx context.Context, sessionID int64, ngay string) (*int64, error) {
	row, err := r.q.LuotTruoc(ctx, sqlcgen.LuotTruocParams{Column1: sessionID, Column2: ngay})
	if err != nil || !row.HasAnchor {
		return nil, err
	}
	return &row.OrdersAhead, nil
}

// luotTruocDon: DKL-02 · ADR-157 — như luotTruoc, mốc là chính đơn.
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
