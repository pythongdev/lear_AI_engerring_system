package tongket

import (
	"banhcuon/be/internal/tongket/internal/sqlcgen"
	"context"
	"encoding/json"
	"fmt"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"math/big"
	"time"
)

// Tên trong gói của tham số sinh sẵn, để chỉ file này nhập code sinh (QC-13).
type (
	khoangCoLam      = sqlcgen.DocNgayCoLamParams
	thamTienThu      = sqlcgen.DocTienThuKyParams
	thamTienChi      = sqlcgen.DocTienChiKyParams
	dongTienThu      = sqlcgen.DocTienThuKyRow
	dongTienChi      = sqlcgen.DocTienChiKyRow
	thamChiLoai      = sqlcgen.DocChiTheoLoaiParams
	thamKeToanNgay   = sqlcgen.DocKeToanNgayParams
	khoangMuaChuaGan = sqlcgen.DocMuaChuaGanNgayParams
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{q: sqlcgen.New(tx)} }
func (r repository) doc(ctx context.Context, ngay string) (out Summary, err error) {
	// Cửa một ngày giữ nguyên hình Summary, cùng phép đọc khoảng với hai đầu bằng nhau.
	raw, err := r.q.DocTongKet(ctx, sqlcgen.DocTongKetParams{Column1: ngay, Column2: ngay})
	if err != nil {
		return out, err
	}
	err = json.Unmarshal(raw, &out)
	return out, err
}

func (r repository) docKhoang(ctx context.Context, from, to string) (out KySo, err error) {
	raw, err := r.q.DocTongKet(ctx, sqlcgen.DocTongKetParams{Column1: from, Column2: to})
	if err != nil {
		return out, err
	}
	if err = json.Unmarshal(raw, &out); err != nil {
		return out, err
	}
	for _, nguoi := range out.Staff {
		if nguoi.WorkDays > 0 {
			out.People++
		}
		out.WorkDays += nguoi.WorkDays
	}
	if out.WorkDays > 0 {
		vnd := out.Revenue.TotalVnd / out.WorkDays
		// Go chia số nguyên về 0; doanh thu âm có dư phải giảm 1 để làm tròn xuống.
		if out.Revenue.TotalVnd%out.WorkDays < 0 {
			vnd--
		}
		out.RevenuePerWorkDayVnd = &vnd
	}
	if out.People > 0 {
		// Nhân phần dư bằng big.Int để không tràn int64, không qua số thực.
		phanLe := big.NewInt(out.OrderCount % out.People)
		phanLe.Mul(phanLe, big.NewInt(10))
		phanLe.Quo(phanLe, big.NewInt(out.People))
		soDon := fmt.Sprintf("%d.%s", out.OrderCount/out.People, phanLe.String())
		out.OrdersPerPerson = &soDon
	}
	return out, nil
}

func (r repository) ngay(ctx context.Context, moc time.Time) (string, error) {
	return r.q.NgayTongKet(ctx, pgtype.Timestamptz{Time: moc, Valid: true})
}

func (r repository) docNgayNguoiLam(ctx context.Context, from, to string) ([]NgayNguoiLam, error) {
	rows, err := r.q.DocNgayNguoiLam(ctx, sqlcgen.DocNgayNguoiLamParams{Column1: from, Column2: to})
	if err != nil {
		return nil, err
	}
	out := make([]NgayNguoiLam, 0, len(rows))
	for _, row := range rows {
		ngay := NgayNguoiLam{SaleDate: row.SaleDate}
		if row.MinimumWorkers.Valid {
			ngay.MinimumWorkers = &row.MinimumWorkers.Int32
		}
		if row.DeclaredWorkers.Valid {
			ngay.DeclaredWorkers = &row.DeclaredWorkers.Int32
		}
		out = append(out, ngay)
	}
	return out, nil
}

type SoNguyenLieuKy struct {
	SupplyItemID int64
	Name         string
	Purchased    string
	Used         string
	TargetDays   *int32
	UnitPriceVnd *int64
}

func (r repository) docSoNguyenLieuKy(ctx context.Context, from, to string) ([]SoNguyenLieuKy, error) {
	rows, err := r.q.DocSoNguyenLieuKy(ctx, sqlcgen.DocSoNguyenLieuKyParams{Column1: from, Column2: to})
	if err != nil {
		return nil, err
	}
	out := make([]SoNguyenLieuKy, 0, len(rows))
	for _, row := range rows {
		so := SoNguyenLieuKy{SupplyItemID: row.SupplyItemID, Name: row.Name, Purchased: row.Purchased, Used: row.Used}
		if row.TargetDays.Valid {
			days := row.TargetDays.Int32
			so.TargetDays = &days
		}
		price, err := row.UnitPriceVnd.Int64Value()
		if err != nil {
			return nil, err
		}
		if price.Valid {
			so.UnitPriceVnd = &price.Int64
		}
		out = append(out, so)
	}
	return out, nil
}

func (r repository) docDangBan(ctx context.Context) ([]dangBan, error) {
	rows, err := r.q.DocDangBan(ctx)
	out := make([]dangBan, 0, len(rows))
	for _, row := range rows {
		out = append(out, dangBan{loai: row.Loai, id: row.ID, ten: row.Name, isPortion: row.IsPortion})
	}
	return out, err
}

func (r repository) docNgayDauCoSo(ctx context.Context) (*string, error) {
	ngay, err := r.q.DocNgayDauCoSo(ctx)
	return chuHoacNil(ngay), err
}

func (r repository) docTungNgay(ctx context.Context, from, to string) ([]NgayKy, error) {
	rows, err := r.q.DocTungNgay(ctx, sqlcgen.DocTungNgayParams{Column1: from, Column2: to})
	out := make([]NgayKy, 0, len(rows))
	for _, d := range rows {
		x := NgayKy{SaleDate: d.SaleDate, TotalVnd: d.TotalVnd, OrderCount: d.OrderCount}
		if d.CoTroi {
			// Đã ghi mà không tick ô nào thì trả mảng rỗng, không phải null.
			x.WeatherCodes = append([]string{}, d.WeatherCodes...)
		}
		out = append(out, x)
	}
	return out, err
}

func (r repository) docMonMoc(ctx context.Context) (map[khoaMon]mocMon, error) {
	rows, err := r.q.DocMonMoc(ctx)
	out := make(map[khoaMon]mocMon, len(rows))
	for _, d := range rows {
		out[khoaMon{d.Loai, d.ID}] = mocMon{ten: d.Name, them: d.NgayThem, ngung: d.NgayNgung}
	}
	return out, err
}

func (r repository) docMonDauHieu(ctx context.Context, from, to string) ([]DauHieuMon, error) {
	rows, err := r.q.DocMonDauHieu(ctx, sqlcgen.DocMonDauHieuParams{Column1: from, Column2: to})
	out := make([]DauHieuMon, 0, len(rows))
	for _, d := range rows {
		out = append(out, DauHieuMon{Kind: d.Loai, ID: d.ID, SavedAccounts: d.Accounts, Sessions: d.Sessions, Reordered: d.Reordered})
	}
	return out, err
}

func (r repository) docGiaoKy(ctx context.Context, from, to string) (map[string]int64, error) {
	rows, err := r.q.DocGiaoKy(ctx, sqlcgen.DocGiaoKyParams{Column1: from, Column2: to})
	out := make(map[string]int64, len(rows))
	for _, d := range rows {
		out[d.Ngay] = d.SoDon
	}
	return out, err
}

type oGioKy struct {
	ngay string
	o    int32
	so   int64
}

func (r repository) docGioKy(ctx context.Context, from, to string) ([]oGioKy, error) {
	rows, err := r.q.DocGioKy(ctx, sqlcgen.DocGioKyParams{Column1: from, Column2: to})
	out := make([]oGioKy, 0, len(rows))
	for _, d := range rows {
		out = append(out, oGioKy{ngay: d.Ngay, o: d.OGio, so: d.SoDon})
	}
	return out, err
}

func (r repository) docGiaMuaGan(ctx context.Context, den string) (map[int64]giaMua, error) {
	rows, err := r.q.DocGiaMuaGan(ctx, den)
	if err != nil {
		return nil, err
	}
	out := make(map[int64]giaMua, len(rows))
	for _, d := range rows {
		luong, e := soThuc(d.Luong)
		if e != nil {
			return nil, e
		}
		out[d.SupplyItemID] = giaMua{tien: new(big.Rat).SetInt64(d.Tien), luong: luong}
	}
	return out, nil
}

func (r repository) docKhachNhom(ctx context.Context, from, to string) ([]dongKhach, error) {
	rows, err := r.q.DocKhachNhom(ctx, sqlcgen.DocKhachNhomParams{Column1: from, Column2: to})
	out := make([]dongKhach, 0, len(rows))
	for _, d := range rows {
		out = append(out, dongKhach{loai: d.Loai, giao: d.Giao, thu: d.Thu, nuaGio: d.NuaGio, suat: d.SoSuat, combo: d.MenuComboID.Int64, ten: d.Ten, don: d.SoDon, tien: d.Tien, n: d.So})
	}
	return out, err
}

func (r repository) docKhachNguoi(ctx context.Context, k DauKy) ([]nguoiKhach, error) {
	rows, err := r.q.DocKhachNguoi(ctx, sqlcgen.DocKhachNguoiParams{Column1: k.From, Column2: k.To, Column3: k.PreviousFrom, Column4: k.PreviousTo})
	out := make([]nguoiKhach, 0, len(rows))
	for _, d := range rows {
		out = append(out, nguoiKhach{soMay: d.SoMay, soTaiKhoan: d.SoTaiKhoan, taiKhoan: d.TaiKhoan, daXoa: d.DaXoa, dau: d.Dau, don: d.SoDon, donTruoc: d.SoDonTruoc})
	}
	return out, err
}

func (r repository) docKhachLuaChon(ctx context.Context, from, to string) ([]NhomLuaChon, error) {
	rows, err := r.q.DocKhachLuaChon(ctx, sqlcgen.DocKhachLuaChonParams{Column1: from, Column2: to})
	if err != nil {
		return nil, err
	}
	out, nhom := []NhomLuaChon{}, int64(0)
	for _, d := range rows {
		if len(out) == 0 || d.NhomID != nhom {
			nhom = d.NhomID
			out = append(out, NhomLuaChon{Name: d.Nhom, Options: []LuaChonKhach{}})
		}
		g := &out[len(out)-1]
		g.Quantity += d.So
		g.Options = append(g.Options, LuaChonKhach{Name: d.Ten, Quantity: d.So})
	}
	for i := range out {
		phan := make([]int64, len(out[i].Options))
		for j, x := range out[i].Options {
			phan[j] = x.Quantity
		}
		for j, p := range phanTramDu100(phan, out[i].Quantity) {
			out[i].Options[j].Percent = p
		}
	}
	return out, nil
}

func (r repository) docKhachSao(ctx context.Context, from, to string) ([]saoCuaBan, error) {
	rows, err := r.q.DocKhachSao(ctx, sqlcgen.DocKhachSaoParams{Column1: from, Column2: to})
	out := make([]saoCuaBan, 0, len(rows))
	for _, d := range rows {
		out = append(out, saoCuaBan{phien: d.Phien, sao: int64(d.Stars), giayDoi: d.GiayDoi, thieuVet: d.ThieuVet})
	}
	return out, err
}

// docVanHanhNgay trả mọi ngày của khoảng, kèm từng đơn tại bàn của ngày.
func (r repository) docVanHanhNgay(ctx context.Context, from, to string) (map[string]ngayVanHanh, error) {
	rows, err := r.q.DocVanHanhNgay(ctx, sqlcgen.DocVanHanhNgayParams{Column1: from, Column2: to})
	if err != nil {
		return nil, err
	}
	don, err := r.q.DocDoiKy(ctx, sqlcgen.DocDoiKyParams{Column1: from, Column2: to})
	if err != nil {
		return nil, err
	}
	khau, err := r.q.DocKhauKy(ctx, sqlcgen.DocKhauKyParams{Column1: from, Column2: to})
	if err != nil {
		return nil, err
	}
	tram := map[int64][]tramXong{}
	for _, k := range khau {
		tram[k.Don] = append(tram[k.Don], tramXong{ma: k.StationCode, giay: k.GiayXong})
	}
	theo := map[string][]donDoi{}
	for _, d := range don {
		theo[d.SaleDate] = append(theo[d.SaleDate], donDoi{phien: d.Phien, giayDuyet: d.GiayDuyet, giayDoi: d.GiayDoi, thieuVet: d.ThieuVet, tram: tram[d.Don]})
	}
	out := make(map[string]ngayVanHanh, len(rows))
	for _, x := range rows {
		out[x.SaleDate] = ngayVanHanh{ngay: x.SaleDate, canNguoi: x.CanNguoi, khaiNguoi: x.KhaiNguoi, datTruoc: x.DatTruoc, huy: x.DonHuy, hoan: x.LanHoan, sai: x.MonSai, giayDung: x.GiayDung,
			daDem: x.DaDem, daDoiSoat: x.DaDoiSoat, ghiNguyenLieu: x.GhiNguyenLieu, duCong: x.DuCong, don: theo[x.SaleDate]}
	}
	return out, nil
}

// docChayBan đọc lượt bàn, đơn giao và các lần mất điện, mất mạng của khoảng; hai phần đầu theo ngày.
func (r repository) docChayBan(ctx context.Context, from, to string) (ban map[string]soBanNgay, giao map[string]ngayGiao, mat []lanMat, err error) {
	luot, err := r.q.DocLuotBan(ctx, sqlcgen.DocLuotBanParams{Column1: from, Column2: to, Column3: gioDongTu, Column4: gioDongDen})
	if err != nil {
		return nil, nil, nil, err
	}
	ban = make(map[string]soBanNgay, len(luot))
	for _, x := range luot {
		ban[x.SaleDate] = soBanNgay{soBan: x.SoBan, luot: x.Luot, luotRo: x.LuotRo, giayNgoi: x.GiayNgoi, luotDong: x.LuotDong, giayKin: x.GiayKin, dongNhat: x.DongNhat}
	}
	don, err := r.q.DocGiaoHen(ctx, sqlcgen.DocGiaoHenParams{Column1: from, Column2: to, Column3: gioDongTu, Column4: gioDongDen})
	if err != nil {
		return nil, nil, nil, err
	}
	giao = make(map[string]ngayGiao, len(don))
	for _, x := range don {
		giao[x.SaleDate] = ngayGiao{don: x.SoDon, coHen: x.CoHen, muon: x.Muon, henSau: x.HenSau}
	}
	lan, err := r.q.DocMatMay(ctx, sqlcgen.DocMatMayParams{Column1: from, Column2: to})
	for _, x := range lan {
		mat = append(mat, lanMat{ngay: x.Ngay, tu: x.TuGio, giay: x.Giay})
	}
	return ban, giao, mat, err
}

func (r repository) docKinBan(ctx context.Context, from, to string) (map[string]ngayKinBan, error) {
	rows, err := r.q.DocKinBan(ctx, sqlcgen.DocKinBanParams{Column1: from, Column2: to})
	out := make(map[string]ngayKinBan, len(rows))
	for _, x := range rows {
		out[x.SaleDate] = ngayKinBan{soBan: x.SoBan, dongNhat: x.DongNhat, khongRo: x.SoKhongRo}
	}
	return out, err
}

func (r repository) docMucGioCao(ctx context.Context, ngay string) (int64, error) {
	return r.q.DocMucGioCao(ctx, ngay)
}

// lapKeHoachRieng có hiệu lực tới hết giao dịch; lý do ở docChuQuan.
func (r repository) lapKeHoachRieng(ctx context.Context) error {
	_, err := r.q.LapKeHoachRieng(ctx)
	return err
}

func (r repository) docNguoiPhu(ctx context.Context, tu, den string) (NghiKy, ViecKy, DanhGiaKy, error) {
	x, err := r.q.DocNguoiPhu(ctx, sqlcgen.DocNguoiPhuParams{Column1: tu, Column2: den})
	if err != nil {
		return NghiKy{}, ViecKy{}, DanhGiaKy{}, err
	}
	viec := ViecKy{Assigned: x.Giao, Done: x.Xong}
	if x.Giao > 0 {
		// Làm tròn xuống: còn một việc chưa xong thì không nói 100%.
		p := x.Xong * 100 / x.Giao
		viec.DonePercent = &p
	}
	return NghiKy{Notices: x.LanNghi, NoticeDays: x.NgayNghi}, viec, DanhGiaKy{x.Tot, x.Dat, x.CoGang}, nil
}

func (r repository) docTramNguoi(ctx context.Context) (TramKy, error) {
	rows, err := r.q.DocTramNguoi(ctx)
	if err != nil {
		return TramKy{}, err
	}
	dem := map[string]int64{}
	for _, x := range rows {
		dem[x.StationCode] = x.SoNguoi
	}
	return tramKy(dem), nil
}
