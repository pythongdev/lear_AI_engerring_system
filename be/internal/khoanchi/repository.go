package khoanchi

import (
	"context"
	"time"

	"banhcuon/be/internal/khoanchi/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// Tên trong gói cho các dòng đọc mà luật cách chia cần, để service không nhập sqlcgen (QC-13).
type (
	loaiDaTim     = sqlcgen.TimLoaiRow
	khoanDangKhoa = sqlcgen.KhoaKhoanRow
	dongTraThang  = sqlcgen.DocTraThangRow
)

// repository chỉ gọi sqlc trên giao dịch đã qua quyền của service (QC-13).
type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{q: sqlcgen.New(tx)} }
func (r repository) themLoai(ctx context.Context, ten string, ket, tracks, thang bool) (Loai, error) {
	row, err := r.q.ThemLoai(ctx, sqlcgen.ThemLoaiParams{Name: ten, PaidFromTill: ket, TracksSupply: tracks, BilledMonthly: thang})
	return Loai{ID: row.ID, Name: row.Name, PaidFromTill: row.PaidFromTill, TracksSupply: row.TracksSupply, Monthly: row.BilledMonthly, OwnerWage: row.OwnerWage, Items: []KhoanCon{}}, err
}
func (r repository) docLoai(ctx context.Context) ([]Loai, error) {
	rows, err := r.q.DocLoai(ctx)
	if err != nil {
		return nil, err
	}
	out := make([]Loai, 0, len(rows))
	for _, row := range rows {
		out = append(out, Loai{ID: row.ID, Name: row.Name, PaidFromTill: row.PaidFromTill, TracksSupply: row.TracksSupply, Monthly: row.BilledMonthly, OwnerWage: row.OwnerWage, Items: []KhoanCon{}, LastPaidDate: ngayHoacNil(row.LastPaidDate)})
	}
	items, err := r.q.DocKhoanCon(ctx)
	if err != nil {
		return nil, err
	}
	for _, item := range items {
		for i := range out {
			if out[i].ID == item.ExpenseCategoryID {
				out[i].Items = append(out[i].Items, KhoanCon{ID: item.ID, CategoryID: item.ExpenseCategoryID, Name: item.Name, SupplyItemID: idPointer(item.SupplyItemID), LastPaidDate: ngayHoacNil(item.LastPaidDate)})
				break
			}
		}
	}
	return out, nil
}
func (r repository) timLoai(ctx context.Context, id int64) (sqlcgen.TimLoaiRow, error) {
	return r.q.TimLoai(ctx, id)
}
func (r repository) khoaKhoan(ctx context.Context, id int64) (sqlcgen.KhoaKhoanRow, error) {
	return r.q.KhoaKhoan(ctx, id)
}
func (r repository) ngayTuongLai(ctx context.Context, ngay string, moc time.Time) (bool, error) {
	return r.q.NgayTuongLai(ctx, sqlcgen.NgayTuongLaiParams{Column1: ngay, Column2: pgtype.Timestamptz{Time: moc, Valid: true}})
}
func (r repository) ghi(ctx context.Context, p YeuCau) (int64, error) {
	return r.q.Ghi(ctx, sqlcgen.GhiParams{ExpenseCategoryID: p.CategoryID, AmountVnd: p.Amount, Column3: p.PaidDate, ExpenseItemID: nullableID(p.ItemID), Column5: dateValue(p.ReceivedDate), Column6: dateValue(p.BillMonth), SpreadDays: soNgayChia(p), SupplierID: nullableID(p.SupplierID), DocumentNo: chuValue(p.DocumentNo), OnCredit: p.OnCredit})
}
func (r repository) suaMuaHang(ctx context.Context, id int64, m MuaHang) error {
	return r.q.SuaMuaHang(ctx, sqlcgen.SuaMuaHangParams{ID: id, SupplierID: nullableID(m.SupplierID), DocumentNo: chuValue(m.DocumentNo), OnCredit: m.OnCredit})
}
func (r repository) sua(ctx context.Context, id int64, p YeuCau) error {
	return r.q.Sua(ctx, sqlcgen.SuaParams{ID: id, ExpenseCategoryID: p.CategoryID, AmountVnd: p.Amount, Column4: p.PaidDate, ExpenseItemID: nullableID(p.ItemID), Column6: dateValue(p.ReceivedDate), Column7: dateValue(p.BillMonth), SpreadDays: soNgayChia(p)})
}
func khoan(row sqlcgen.DocKhoanRow) Khoan {
	return Khoan{ItemID: idPointer(row.ExpenseItemID), ItemName: textPointer(row.ItemName), ID: row.ID, CategoryID: row.ExpenseCategoryID, CategoryName: row.CategoryName, PaidFromTill: row.PaidFromTill, Amount: row.AmountVnd, PaidDate: row.PaidDate, ReceivedDate: ngayHoacNil(row.ReceivedDate), BillMonth: ngayHoacNil(row.BillMonth), SpreadDays: int64(row.SpreadDays), MuaHang: MuaHang{SupplierID: idPointer(row.SupplierID), DocumentNo: textPointer(row.DocumentNo), OnCredit: row.OnCredit}, SupplierName: textPointer(row.SupplierName), PersonID: row.PersonID, PersonName: row.PersonName, CreatedAt: row.CreatedAt.Time}
}
func (r repository) docKhoan(ctx context.Context, id int64) (Khoan, error) {
	row, err := r.q.DocKhoan(ctx, id)
	return khoan(row), err
}
func (r repository) doc(ctx context.Context, loc BoLoc) ([]Khoan, error) {
	p := sqlcgen.DocParams{Column1: loc.From, Column2: loc.To}
	if loc.CategoryID != nil {
		p.Column3 = *loc.CategoryID
	}
	if loc.ItemID != nil {
		p.Column6 = *loc.ItemID
	}
	if loc.PaidFromTill != nil {
		p.Column4 = true
		p.Column5 = *loc.PaidFromTill
	}
	rows, err := r.q.Doc(ctx, p)
	if err != nil {
		return nil, err
	}
	out := make([]Khoan, 0, len(rows))
	for _, row := range rows {
		out = append(out, khoan(sqlcgen.DocKhoanRow(row)))
	}
	return out, nil
}

func nullableID(id *int64) pgtype.Int8 {
	if id == nil {
		return pgtype.Int8{}
	}
	return pgtype.Int8{Int64: *id, Valid: true}
}
func chuValue(s *string) pgtype.Text {
	if s == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *s, Valid: true}
}
func idPointer(v pgtype.Int8) *int64 {
	if !v.Valid {
		return nil
	}
	return &v.Int64
}
func textPointer(v pgtype.Text) *string {
	if !v.Valid {
		return nil
	}
	return &v.String
}

func (r repository) timKhoanCon(ctx context.Context, id, category int64) (*int64, error) {
	supply, err := r.q.TimKhoanCon(ctx, sqlcgen.TimKhoanConParams{ID: id, ExpenseCategoryID: category})
	return idPointer(supply), err
}
func (r repository) khoaLoai(ctx context.Context, id int64) error {
	_, err := r.q.KhoaLoai(ctx, id)
	return err
}
func (r repository) khoaCon(ctx context.Context, id int64) (sqlcgen.KhoaKhoanConRow, error) {
	return r.q.KhoaKhoanCon(ctx, id)
}
func (r repository) loaiConMuaNo(ctx context.Context, id int64) (bool, error) {
	return r.q.LoaiConMuaNo(ctx, id)
}
func (r repository) loaiDangDung(ctx context.Context, id int64) (bool, error) {
	return r.q.LoaiDangDung(ctx, id)
}
func (r repository) conDangDung(ctx context.Context, id int64) (bool, error) {
	return r.q.KhoanConDangDung(ctx, nullableID(&id))
}
func (r repository) doiTenLoai(ctx context.Context, id int64, name string) (Loai, error) {
	row, err := r.q.SuaLoai(ctx, sqlcgen.SuaLoaiParams{ID: id, Name: name})
	return Loai{ID: row.ID, Name: row.Name, PaidFromTill: row.PaidFromTill, TracksSupply: row.TracksSupply, Monthly: row.BilledMonthly, OwnerWage: row.OwnerWage, Items: []KhoanCon{}}, err
}
func (r repository) themCon(ctx context.Context, category int64, name string, supply *int64) (KhoanCon, error) {
	row, err := r.q.ThemKhoanCon(ctx, sqlcgen.ThemKhoanConParams{ExpenseCategoryID: category, Name: name, TracksSupply: supply != nil, SupplyItemID: nullableID(supply)})
	return KhoanCon{ID: row.ID, CategoryID: row.ExpenseCategoryID, Name: row.Name, SupplyItemID: idPointer(row.SupplyItemID)}, err
}
func (r repository) doiTenCon(ctx context.Context, id int64, name string) (KhoanCon, error) {
	row, err := r.q.SuaKhoanCon(ctx, sqlcgen.SuaKhoanConParams{ID: id, Name: name})
	return KhoanCon{ID: row.ID, CategoryID: row.ExpenseCategoryID, Name: row.Name, SupplyItemID: idPointer(row.SupplyItemID)}, err
}
func (r repository) xoaLoai(ctx context.Context, id int64) error {
	if err := r.q.XoaCacKhoanCon(ctx, id); err != nil {
		return err
	}
	return r.q.XoaLoai(ctx, id)
}
func (r repository) xoaCon(ctx context.Context, id int64) error { return r.q.XoaKhoanCon(ctx, id) }
func (r repository) xoa(ctx context.Context, id int64) error    { return r.q.Xoa(ctx, id) }
func (r repository) docCon(ctx context.Context, id int64) (KhoanCon, error) {
	row, err := r.q.DocCon(ctx, id)
	return KhoanCon{ID: row.ID, CategoryID: row.ExpenseCategoryID, Name: row.Name, SupplyItemID: idPointer(row.SupplyItemID)}, err
}

// ngayHoacNil đổi chuỗi rỗng (mục/khoản con chưa có khoản chi nào) thành null trên JSON (KC-05).
func ngayHoacNil(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
func dateValue(s *string) string {
	if s == nil {
		return ""
	}
	return *s
}

// Ba câu của chuyển mục và dùng lại (KC-06); chỉ repository gọi sqlcgen (QC-13).
func (r repository) moCon(ctx context.Context, id int64) error { return r.q.MoKhoanCon(ctx, id) }
func (r repository) khoaCacKhoan(ctx context.Context, id int64) ([]sqlcgen.KhoaCacKhoanRow, error) {
	return r.q.KhoaCacKhoan(ctx, nullableID(&id))
}
func (r repository) chuyenMuc(ctx context.Context, id, dest int64) error {
	return r.q.ChuyenMuc(ctx, sqlcgen.ChuyenMucParams{ID: id, ExpenseCategoryID: dest})
}

// soNgayChia: lần ghi của mục theo dõi lượng (chuyển mục, KC-06) không đi qua kiemChia và luôn là 1 ngày.
func soNgayChia(p YeuCau) int32 {
	if p.SpreadDays == 0 {
		return 1
	}
	return int32(p.SpreadDays) //nolint:gosec // cửa đã chặn 1…366
}
func (r repository) datTraThang(ctx context.Context, id int64, bat bool) (Loai, error) {
	row, err := r.q.DatTraThang(ctx, sqlcgen.DatTraThangParams{ID: id, BilledMonthly: bat})
	return Loai{ID: row.ID, Name: row.Name, PaidFromTill: row.PaidFromTill, TracksSupply: row.TracksSupply, Monthly: row.BilledMonthly, OwnerWage: row.OwnerWage, Items: []KhoanCon{}}, err
}
func (r repository) datCongChuQuan(ctx context.Context, id int64, bat bool) (Loai, error) {
	row, err := r.q.DatCongChuQuan(ctx, sqlcgen.DatCongChuQuanParams{ID: id, OwnerWage: bat})
	return Loai{ID: row.ID, Name: row.Name, PaidFromTill: row.PaidFromTill, TracksSupply: row.TracksSupply, Monthly: row.BilledMonthly, OwnerWage: row.OwnerWage, Items: []KhoanCon{}}, err
}
func (r repository) docTraThang(ctx context.Context, thang string) ([]sqlcgen.DocTraThangRow, error) {
	return r.q.DocTraThang(ctx, thang)
}
