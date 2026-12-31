package don

import (
	"context"
	"encoding/json"
	"time"

	"banhcuon/be/internal/don/internal/sqlcgen"
	"banhcuon/be/internal/gia"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// repository nhận giao dịch của service; chỉ gọi code sqlc sinh (QC-13).
type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{q: sqlcgen.New(tx)} }

func mocPG(t time.Time) pgtype.Timestamptz { return pgtype.Timestamptz{Time: t, Valid: true} }

func chuPG(s *string) pgtype.Text {
	if s == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *s, Valid: true}
}

func chuGo(t pgtype.Text) *string {
	if !t.Valid {
		return nil
	}
	return &t.String
}

func soGo(n pgtype.Int8) *int64 {
	if !n.Valid {
		return nil
	}
	return &n.Int64
}

func (r repository) dongHo(ctx context.Context) (time.Time, error) {
	moc, err := r.q.DongHo(ctx)
	return moc.Time, err
}

func (r repository) danhDauGapKhoaDon(ctx context.Context, id int64) (string, error) {
	return r.q.DanhDauGapKhoaDon(ctx, id)
}

func (r repository) danhDauGapDocDau(ctx context.Context, id int64) (time.Time, error) {
	row, err := r.q.DanhDauGapDocDau(ctx, id)
	return row.MarkedAt.Time, err
}

// danhDauGapThemDau: mốc rỗng là bấm lúc này.
func (r repository) danhDauGapThemDau(ctx context.Context, id int64, reason string, at pgtype.Timestamptz) (time.Time, error) {
	markedAt, err := r.q.DanhDauGapThemDau(ctx, sqlcgen.DanhDauGapThemDauParams{SalesOrderID: id, ReasonCode: reason, Column3: at})
	return markedAt.Time, err
}

func (r repository) boGapKhoaDon(ctx context.Context, id int64) (string, error) {
	return r.q.BoGapKhoaDon(ctx, id)
}

func (r repository) boGapDocDau(ctx context.Context, id int64) (int64, error) {
	return r.q.BoGapDocDau(ctx, id)
}

func (r repository) boGapCapNhat(ctx context.Context, urgencyID int64) error {
	_, err := r.q.BoGapCapNhat(ctx, urgencyID)
	return err
}

func (r repository) tamDung(ctx context.Context, moc time.Time) (bool, error) {
	return r.q.TamDung(ctx, mocPG(moc))
}

func (r repository) quanMu(ctx context.Context, moc time.Time) (bool, error) {
	return r.q.QuanMu(ctx, mocPG(moc))
}

// docDon đọc đơn theo dấu, kèm mã QR đã gọi và cờ mang về của từng dòng (để so lần gửi lại).
func (r repository) docDon(ctx context.Context, submission string) (DaTao, string, []bool, error) {
	row, err := r.q.DocDon(ctx, submission)
	if err != nil {
		return DaTao{}, "", nil, err
	}
	out := DaTao{SalesOrderID: row.ID, TableSessionID: row.TableSessionID, DiningTableID: row.DiningTableID,
		ChannelCode: row.ChannelCode, Status: row.Status, TotalVnd: row.Column7}
	out.LienHe = LienHe{HandoverCode: row.HandoverCode, CustomerPhone: row.CustomerPhone,
		DeliveryAddress: chuGo(row.DeliveryAddress), CustomerName: chuGo(row.CustomerName), ContactNote: chuGo(row.ContactNote)}
	// PostgreSQL kết xuất mốc JSON theo múi giờ phiên kết nối (hợp đồng §6).
	if err := json.Unmarshal(row.Column13, &out.LienHe.CustomerNeededAt); err != nil {
		return DaTao{}, "", nil, err
	}
	if err := json.Unmarshal(row.Column8, &out.Lines); err != nil {
		return DaTao{}, "", nil, err
	}
	var takeaways []bool
	err = json.Unmarshal(row.Column9, &takeaways)
	return out, row.Code, takeaways, err
}

func (r repository) khoaPhien(ctx context.Context, tableID int64) (int64, string, error) {
	row, err := r.q.KhoaPhien(ctx, tableID)
	return row.ID, row.Status, err
}

func (r repository) themPhien(ctx context.Context) (int64, error) { return r.q.ThemPhien(ctx, "open") }

func (r repository) themBan(ctx context.Context, sessionID, tableID int64) error {
	return r.q.ThemBan(ctx, sqlcgen.ThemBanParams{TableSessionID: sessionID, DiningTableID: tableID})
}

func (r repository) themDon(ctx context.Context, channel, status string, sessionID, tableID int64, submission string, qrID *int64, lh LienHe, customer ...int64) (int64, error) {
	var qr pgtype.Int8
	if qrID != nil {
		qr = pgtype.Int8{Int64: *qrID, Valid: true}
	}
	var can pgtype.Timestamptz
	if lh.CustomerNeededAt != nil {
		can = mocPG(*lh.CustomerNeededAt)
	}
	var customerID pgtype.Int8
	if len(customer) > 0 && customer[0] > 0 {
		customerID = pgtype.Int8{Int64: customer[0], Valid: true}
	}
	return r.q.ThemDon(ctx, sqlcgen.ThemDonParams{ChannelCode: channel, Status: status, Column3: sessionID, Column4: tableID,
		SubmissionCode: submission, QrCodeID: qr, Column7: lh.HandoverCode, Column8: lh.CustomerPhone,
		DeliveryAddress: chuPG(lh.DeliveryAddress), CustomerNeededAt: can, CustomerName: chuPG(lh.CustomerName), ContactNote: chuPG(lh.ContactNote), CustomerAccountID: customerID})
}

func (r repository) themDongTaiMoc(ctx context.Context, donID int64, d gia.Dong, takeaway *bool, at pgtype.Timestamptz) (int64, error) {
	// Dòng món luôn có món và số thành phần; hai cột chỉ rỗng ở dòng combo (ADR-117).
	mon := pgtype.Int8{Int64: d.MenuItemID, Valid: true}
	n := pgtype.Int4{Int32: int32(len(d.Components)), Valid: true}
	if takeaway == nil {
		return r.q.ThemDongMangDi(ctx, sqlcgen.ThemDongMangDiParams{SalesOrderID: donID, Quantity: d.Quantity,
			MenuItemID: mon, ItemName: d.ItemName, UnitPriceVnd: d.UnitPriceVnd, ComponentCount: n, Column7: at})
	}
	return r.q.ThemDong(ctx, sqlcgen.ThemDongParams{SalesOrderID: donID, Quantity: d.Quantity, MenuItemID: mon,
		ItemName: d.ItemName, UnitPriceVnd: d.UnitPriceVnd, ComponentCount: n, IsTakeaway: *takeaway, Column8: at})
}

// ghiDong ghi một dòng đã tính giá cùng ảnh chụp của nó — dòng món, hoặc dòng combo rồi các suất con của nó trong cùng
// giao dịch (ADR-117 điểm 2). takeaway nil là đơn ngoài bàn; mốc rỗng là now() của giao dịch.
func (r repository) ghiDong(ctx context.Context, donID int64, d gia.Dong, takeaway *bool, at pgtype.Timestamptz) error {
	if d.MenuComboID == 0 {
		id, err := r.themDongTaiMoc(ctx, donID, d, takeaway, at)
		if err != nil {
			return err
		}
		return r.ghiAnh(ctx, id, d)
	}
	mangVe := takeaway != nil && *takeaway
	combo, err := r.q.ThemDongCombo(ctx, sqlcgen.ThemDongComboParams{SalesOrderID: donID, Quantity: d.Quantity,
		MenuComboID: pgtype.Int8{Int64: d.MenuComboID, Valid: true}, ItemName: d.ItemName, UnitPriceVnd: d.UnitPriceVnd,
		IsTakeaway: mangVe, Column7: at})
	if err != nil {
		return err
	}
	for _, s := range d.Portions {
		id, err := r.q.ThemDongCon(ctx, sqlcgen.ThemDongConParams{SalesOrderID: donID, Quantity: s.Quantity,
			MenuItemID: pgtype.Int8{Int64: s.MenuItemID, Valid: true}, ItemName: s.ItemName, UnitPriceVnd: s.UnitPriceVnd,
			ComponentCount:    pgtype.Int4{Int32: int32(len(s.Components)), Valid: true},
			ParentOrderLineID: pgtype.Int8{Int64: combo, Valid: true}, IsTakeaway: mangVe, Column9: at})
		if err != nil {
			return err
		}
		if err := r.ghiAnh(ctx, id, s); err != nil {
			return err
		}
	}
	return nil
}

// ghiAnh chép ảnh chụp thành phần và lựa chọn của một dòng món.
func (r repository) ghiAnh(ctx context.Context, id int64, d gia.Dong) error {
	n := int32(len(d.Components))
	for i, c := range d.Components {
		if err := r.themThanhPhan(ctx, id, int32(i+1), n, c); err != nil {
			return err
		}
	}
	for _, o := range d.Options {
		if err := r.themLuaChon(ctx, id, o); err != nil {
			return err
		}
	}
	return nil
}

func (r repository) themThanhPhan(ctx context.Context, dongID int64, viTri, n int32, c gia.ThanhPhan) error {
	return r.q.ThemThanhPhan(ctx, sqlcgen.ThemThanhPhanParams{OrderLineID: dongID, Position: viTri, LineComponentCount: n,
		MenuComponentID: c.MenuComponentID, ComponentName: c.ComponentName, Quantity: c.Quantity,
		TakesFilling: c.TakesFilling, BasePriceVnd: c.BasePriceVnd})
}

func (r repository) themLuaChon(ctx context.Context, dongID int64, o gia.LuaChon) error {
	return r.q.ThemLuaChon(ctx, sqlcgen.ThemLuaChonParams{OrderLineID: dongID, MenuOptionID: o.MenuOptionID,
		OptionGroupName: o.OptionGroupName, OptionName: o.OptionName, SurchargeVnd: o.SurchargeVnd})
}

// Ba câu của cửa duyệt hoặc từ chối: đọc phiên của đơn, khoá phiên, khoá đơn.
func (r repository) docPhienDon(ctx context.Context, tuChoi bool, id int64) (*int64, error) {
	if tuChoi {
		n, err := r.q.TuChoiDocPhien(ctx, id)
		return soGo(n), err
	}
	n, err := r.q.DuyetDocPhien(ctx, id)
	return soGo(n), err
}

func (r repository) khoaPhienDon(ctx context.Context, tuChoi bool, sessionID int64) (string, error) {
	if tuChoi {
		return r.q.TuChoiKhoaPhien(ctx, sessionID)
	}
	return r.q.DuyetKhoaPhien(ctx, sessionID)
}

func (r repository) khoaDon(ctx context.Context, tuChoi bool, id int64) (string, error) {
	if tuChoi {
		return r.q.TuChoiKhoaDon(ctx, id)
	}
	row, err := r.q.DuyetKhoaDon(ctx, id)
	return row.Status, err
}

type duyetDon struct {
	status           string
	channelCode      string
	customerNeededAt pgtype.Timestamptz
}

func (r repository) duyetKhoaDon(ctx context.Context, id int64) (duyetDon, error) {
	row, err := r.q.DuyetKhoaDon(ctx, id)
	return duyetDon{status: row.Status, channelCode: row.ChannelCode, customerNeededAt: row.CustomerNeededAt}, err
}

type donDoiGioHen struct {
	status      string
	channelCode string
	coViecTram  bool
}

func (r repository) neededAtKhoaDon(ctx context.Context, id int64) (donDoiGioHen, error) {
	row, err := r.q.NeededAtKhoaDon(ctx, id)
	return donDoiGioHen{status: row.Status, channelCode: row.ChannelCode, coViecTram: row.HasStationJobs}, err
}

func (r repository) neededAtCapNhat(ctx context.Context, id int64, can time.Time) error {
	return r.q.NeededAtCapNhat(ctx, sqlcgen.NeededAtCapNhatParams{ID: id, CustomerNeededAt: mocPG(can)})
}

func (r repository) huyDocPhien(ctx context.Context, id int64) (*int64, error) {
	n, err := r.q.HuyDocPhien(ctx, id)
	return soGo(n), err
}

type donHen struct {
	id     int64
	status string
}

// nhaHenKhoaDon khoá các đơn đặt trước tới lần nhắc đầu, bỏ qua đơn đang bị khoá; đọc hết trước khi trả.
func (r repository) nhaHenKhoaDon(ctx context.Context, denMoc time.Time) ([]donHen, error) {
	rows, err := r.q.NhaHenKhoaDon(ctx, mocPG(denMoc))
	out := make([]donHen, len(rows))
	for i, row := range rows {
		out[i] = donHen{row.ID, row.Status}
	}
	return out, err
}

func (r repository) nhacHen(ctx context.Context) ([]NhacHen, error) {
	rows, err := r.q.NhacHen(ctx)
	if err != nil {
		return nil, err
	}
	out := make([]NhacHen, len(rows))
	for i, row := range rows {
		out[i] = NhacHen{SalesOrderID: row.ID, Status: row.Status}
		// Giữ độ lệch múi giờ của phiên PostgreSQL như hợp đồng §6.
		if err := json.Unmarshal(row.NeededAt, &out[i].CustomerNeededAt); err != nil {
			return nil, err
		}
	}
	return out, nil
}

func (r repository) docDanhSachGoiLai(ctx context.Context) ([]OrderCallbackEntry, error) {
	rows, err := r.q.DocDanhSachGoiLai(ctx)
	if err != nil {
		return nil, err
	}
	out := make([]OrderCallbackEntry, len(rows))
	for i, row := range rows {
		out[i] = OrderCallbackEntry{
			SalesOrderID: row.SalesOrderID, ChannelCode: row.ChannelCode, CancelKind: row.CancelKind,
			ListedAt: row.ListedAt.Time, CustomerPhone: row.CustomerPhone.String,
			CustomerName: chuGo(row.CustomerName),
		}
		if row.CustomerNeededAt.Valid {
			neededAt := row.CustomerNeededAt.Time
			out[i].CustomerNeededAt = &neededAt
		}
	}
	return out, nil
}

func (r repository) dongHoGoiLai(ctx context.Context) (time.Time, error) {
	moc, err := r.q.DongHoGoiLai(ctx)
	return moc.Time, err
}

func (r repository) daGoiKhoa(ctx context.Context, salesOrderID int64) (sqlcgen.DaGoiKhoaRow, error) {
	return r.q.DaGoiKhoa(ctx, salesOrderID)
}

func (r repository) daGoiGhi(ctx context.Context, id, personID int64, outcome string, at time.Time) (OrderCallback, error) {
	row, err := r.q.DaGoiGhi(ctx, sqlcgen.DaGoiGhiParams{
		ID: id, CalledByPersonID: pgtype.Int8{Int64: personID, Valid: true},
		CallOutcomeCode: pgtype.Text{String: outcome, Valid: true},
		CalledAt:        mocPG(at),
	})
	if err != nil {
		return OrderCallback{}, err
	}
	return OrderCallback{
		SalesOrderID: row.SalesOrderID, CancelKind: row.CancelKind, ListedAt: row.ListedAt.Time,
		CalledAt: row.CalledAt.Time, CalledByPersonID: row.CalledByPersonID.Int64, CallOutcome: row.CallOutcome.String,
	}, nil
}

func (r repository) roiQuanKhoaDon(ctx context.Context, id int64) (string, *string, error) {
	row, err := r.q.RoiQuanKhoaDon(ctx, id)
	return row.Status, chuGo(row.HandoverCode), err
}

func (r repository) roiQuanKhoaViec(ctx context.Context, id int64) ([]sqlcgen.RoiQuanKhoaViecRow, error) {
	return r.q.RoiQuanKhoaViec(ctx, id)
}

// Nhập bù dùng cùng các ô INSERT của tao_luot_goi, tạo thẳng phiên đã đóng.
func (r repository) themPhienGiay(ctx context.Context, tableID int64, sold time.Time) (int64, error) {
	id, err := r.q.ThemPhien(ctx, "closed")
	if err != nil {
		return 0, err
	}
	err = r.q.ThemBan(ctx, sqlcgen.ThemBanParams{TableSessionID: id, DiningTableID: tableID, SessionClosed: true, CleanedAt: mocPG(sold)})
	return id, err
}

// DocDaTao đọc cùng hình dòng món cho lịch sử khách; bên gọi đã lọc quyền sở hữu.
func DocDaTao(ctx context.Context, tx pgx.Tx, submission string) (DaTao, error) {
	d, _, _, e := newRepository(tx).docDon(ctx, submission)
	return d, e
}

// Bớt món và gói mang về (VDB-12, ADR-191).
func (r repository) botMonLanCu(ctx context.Context, dau string) (cu []DongDaBot, lyDo string, phien int64, err error) {
	rows, err := r.q.BotMonDocLanCu(ctx, dau)
	for _, x := range rows {
		cu = append(cu, DongDaBot{OrderLineID: x.OrderLineID, Quantity: x.Quantity, ServedQuantity: x.ServedQuantity})
		lyDo, phien = x.Reason, x.TableSessionID.Int64
	}
	return cu, lyDo, phien, err
}

func (r repository) botMonKhoaDon(ctx context.Context, phien int64, dongs []int64) (map[int64]string, error) {
	rows, err := r.q.BotMonKhoaDon(ctx, sqlcgen.BotMonKhoaDonParams{TableSessionID: pgtype.Int8{Int64: phien, Valid: true}, Column2: dongs})
	out := make(map[int64]string, len(rows))
	for _, x := range rows {
		out[x.ID] = x.Status
	}
	return out, err
}

func (r repository) botMonDocDong(ctx context.Context, phien int64, dongs []int64) (map[int64]*dongGocBot, error) {
	rows, err := r.q.BotMonDocDong(ctx, sqlcgen.BotMonDocDongParams{TableSessionID: pgtype.Int8{Int64: phien, Valid: true}, Column2: dongs})
	out := make(map[int64]*dongGocBot, len(rows))
	for _, x := range rows {
		out[x.ID] = &dongGocBot{id: x.ID, don: x.SalesOrderID, daGoi: x.DaGoi, conLai: x.ConLai, chiaDeu: x.ChiaDeu}
	}
	return out, err
}

func (r repository) botMonKhoaViec(ctx context.Context, dongs []int64) ([]viecBot, error) {
	rows, err := r.q.BotMonKhoaViec(ctx, dongs)
	out := make([]viecBot, len(rows))
	for i, x := range rows {
		out[i] = viecBot{id: x.ID, dongGoc: x.DongGoc, thanhPhan: x.ThanhPhan, viTri: int64(x.Position), moiDong: x.MoiDong, trangThai: x.Status}
	}
	return out, err
}

func (r repository) botMonThem(ctx context.Context, g dongGocBot, yc YeuCauBot) error {
	return r.q.BotMonThem(ctx, sqlcgen.BotMonThemParams{OrderLineID: g.id, Quantity: g.bot, ServedQuantity: g.daRaTrongDo,
		Reason: yc.Reason, SubmissionCode: yc.SubmissionCode})
}

func (r repository) doiMangVe(ctx context.Context, dong int64, mang bool) error {
	return r.q.MangVeDoi(ctx, sqlcgen.MangVeDoiParams{ID: dong, IsTakeaway: mang})
}

func (r repository) vaoBanThem(ctx context.Context, tu, den int64) error {
	return r.q.VaoBanThem(ctx, sqlcgen.VaoBanThemParams{FromSalesOrderID: tu, ToSalesOrderID: den})
}
