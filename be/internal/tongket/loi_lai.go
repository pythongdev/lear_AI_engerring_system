package tongket

import (
	"context"
	"fmt"
	"math"
	"math/big"
	"sort"
	"strings"
	"time"

	"banhcuon/be/internal/khoanchi"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/tiencong"
	"github.com/jackc/pgx/v5"
)

// Lời lãi của một ngày: lãi = tiền bán − nguyên liệu − tiền công − khoản tháng − chi khác − thưởng (ADR-182). Tính lúc đọc từ
// sổ người đã ghi, không cất (I-025); mỗi khoản chi vào đúng một lần (I-054).

// Trạng thái của một khoản, xếp từ chắc nhất tới thiếu nhất.
const (
	DaChot   = "final"
	TamTinh  = "provisional"
	ConThieu = "missing"
)

const (
	DaGhi      = "recorded"
	DuTinh     = "estimated"
	ThieuGia   = "price"
	ThieuLuong = "usage"
)

type NguyenLieuNgay struct {
	SupplyItemID      int64   `json:"supply_item_id"`
	Name              string  `json:"name"`
	PurchaseUnit      *string `json:"purchase_unit"`
	UsedQuantity      *string `json:"used_quantity"`
	UsedSource        *string `json:"used_source"`
	CostVnd           *int64  `json:"cost_vnd"`
	CostPercent       *int64  `json:"cost_percent"`
	Missing           *string `json:"missing"`
	PurchasedQuantity *string `json:"purchased_quantity"`
	PurchasedVnd      int64   `json:"purchased_vnd"`
	PurchasedPercent  *int64  `json:"purchased_percent"`
}

// MuaChuaGan là khoản mua thuộc mục có theo dõi lượng mà chưa ghi là thứ nào, trả trong ngày. Không trừ vào lãi: nguyên liệu trừ theo
// lượng dùng, trừ thêm ở đây là hai lần (T-570).
type MuaChuaGan struct {
	ExpenseID    int64  `json:"expense_id"`
	CategoryName string `json:"category_name"`
	AmountVnd    int64  `json:"amount_vnd"`
}

type SuppliesCost struct {
	PurchasedTotalVnd       int64            `json:"purchased_total_vnd"`
	PurchasedRevenuePercent *int64           `json:"purchased_revenue_percent"`
	Items                   []NguyenLieuNgay `json:"items"`
	Unassigned              []MuaChuaGan     `json:"unassigned_purchases"`
}

// KhoanNgay là phần của một khoản chi khác rơi vào ngày đang đọc; TotalVnd là cả khoản.
type KhoanNgay struct {
	ExpenseID    int64   `json:"expense_id"`
	CategoryID   int64   `json:"-"`
	CategoryName string  `json:"category_name"`
	ItemName     *string `json:"item_name"`
	AmountVnd    int64   `json:"amount_vnd"`
	TotalVnd     int64   `json:"total_vnd"`
	PaidDate     string  `json:"paid_date"`
	SpreadDays   int64   `json:"spread_days"`
}

type ThuongNgay struct {
	HolidayBonusID int64  `json:"holiday_bonus_id"`
	WorkerName     string `json:"worker_name"`
	AmountVnd      int64  `json:"amount_vnd"`
	TotalVnd       int64  `json:"total_vnd"`
	PaidDate       string `json:"paid_date"`
	SpreadDays     int64  `json:"spread_days"`
}

type DongLai struct {
	Code           string   `json:"code"`
	AmountVnd      *int64   `json:"amount_vnd"`
	RevenuePercent *int64   `json:"revenue_percent"`
	Status         string   `json:"status"`
	MissingNames   []string `json:"missing_names"`
}

type DayProfit struct {
	SaleDate        string                `json:"sale_date"`
	RevenueVnd      int64                 `json:"revenue_vnd"`
	ExpenseTotalVnd int64                 `json:"expense_total_vnd"`
	ProfitVnd       int64                 `json:"profit_vnd"`
	ProfitPercent   *int64                `json:"profit_percent"`
	Status          string                `json:"status"`
	Lines           []DongLai             `json:"lines"`
	Supplies        SuppliesCost          `json:"supplies"`
	Wages           []tiencong.CongVaoLai `json:"wages"`
	Other           []KhoanNgay           `json:"other_expenses"`
	Bonuses         []ThuongNgay          `json:"holiday_bonuses"`
	ReadAt          time.Time             `json:"read_at"`
	thang           []khoanchi.KhoanThang
	coTuan          bool // tuần chứa ngày đã có số tiền công của tuần
}

// DocLoiLai đọc mọi nguồn trong một giao dịch rồi tính; ngày đã kiểm hình ở cửa.
func (s *Service) DocLoiLai(ctx context.Context, nguoi int64, ngay string) (out DayProfit, err error) {
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		ds, e := DocLoiLaiKhoang(ctx, tx, ngay, ngay)
		if e != nil {
			return e
		}
		out = ds[0]
		out.ReadAt, e = ngayban.DongHo(ctx, tx)
		return e
	})
	return out, err
}

// DocLoiLaiKhoang tính lời lãi của mỗi ngày từ tu tới den, tăng dần, mỗi nguồn một lần đọc. Một ngày là khoảng một ngày, nên lãi của kỳ
// và lãi của ngày không có hai phép tính (ADR-186 điểm 3). Đòi tu không sau den; không đặt ReadAt.
func DocLoiLaiKhoang(ctx context.Context, tx pgx.Tx, tu, den string) ([]DayProfit, error) {
	repo := newRepository(tx)
	ngay, err := repo.docTungNgay(ctx, tu, den)
	if err != nil {
		return nil, err
	}
	coLam, err := repo.docNgayCoLam(ctx, tu, den)
	if err != nil {
		return nil, err
	}
	out, viTri := make([]DayProfit, len(ngay)), make(map[string]*DayProfit, len(ngay))
	dsNgay := make([]string, len(ngay))
	for i, x := range ngay {
		out[i] = DayProfit{SaleDate: x.SaleDate, RevenueVnd: x.TotalVnd, Other: []KhoanNgay{}, Bonuses: []ThuongNgay{},
			Supplies: SuppliesCost{Items: []NguyenLieuNgay{}, Unassigned: []MuaChuaGan{}}}
		viTri[x.SaleDate], dsNgay[i] = &out[i], x.SaleDate
		coLam[x.SaleDate] = coLam[x.SaleDate] || x.OrderCount > 0
	}
	if err = repo.docNguyenLieuNgay(ctx, dsNgay, coLam, viTri); err != nil {
		return nil, err
	}
	if err = repo.docMuaChuaGan(ctx, tu, den, viTri); err != nil {
		return nil, err
	}
	if err = repo.docChiKhacNgay(ctx, dsNgay, viTri); err != nil {
		return nil, err
	}
	if err = repo.docThuongNgay(ctx, dsNgay, viTri); err != nil {
		return nil, err
	}
	cong, coTuan, err := tiencong.CongVaTuanKhoang(ctx, tx, tu, den)
	if err != nil {
		return nil, err
	}
	thang, err := khoanchi.TraThangKhoang(ctx, tx, tu, den)
	if err != nil {
		return nil, err
	}
	if len(cong) != len(out) || len(thang) != len(out) {
		return nil, fmt.Errorf("lời lãi %s–%s: các nguồn khác số ngày", tu, den)
	}
	for i := range out {
		out[i].Wages, out[i].thang, out[i].coTuan = cong[i], thang[i].Items, coTuan[i]
		if err = out[i].tinh(thang[i]); err != nil {
			return nil, err
		}
	}
	return out, nil
}

type gomKhoan struct {
	tong, soDong int64
	tamTinh      bool
	thieu        []string
	err          error
}

func (g *gomKhoan) them(tien *int64, ten string, tamTinh bool) {
	if tien == nil {
		g.thieu = append(g.thieu, ten)
		return
	}
	g.soDong++
	g.tamTinh = g.tamTinh || tamTinh
	if *tien > math.MaxInt64-g.tong {
		g.err = fmt.Errorf("tổng một khoản của ngày vượt giới hạn int64")
		return
	}
	g.tong += *tien
}

// dong đóng một khoản: không dòng nào có số mà có dòng thiếu thì số tiền là chưa biết, không phải 0.
func (g gomKhoan) dong(ma string) DongLai {
	d := DongLai{Code: ma, Status: DaChot, MissingNames: []string{}}
	if g.soDong > 0 || len(g.thieu) == 0 {
		tong := g.tong
		d.AmountVnd = &tong
	}
	if g.tamTinh {
		d.Status = TamTinh
	}
	if len(g.thieu) > 0 {
		d.Status, d.MissingNames = ConThieu, g.thieu
	}
	return d
}

// tinh dựng năm khoản, lãi và phần trăm từ các nguồn đã đọc. Khoản chưa biết không được trừ, nên khi còn thiếu số thì lãi đang
// cao hơn thật (ADR-182 điểm 12).
func (p *DayProfit) tinh(thang khoanchi.TraThang) error {
	var nl, cong, dien, khac, thuong, mua gomKhoan
	for _, x := range p.Supplies.Items {
		mua.them(&x.PurchasedVnd, x.Name, false)
		if x.CostVnd != nil || x.Missing != nil {
			nl.them(x.CostVnd, x.Name, x.UsedSource != nil && *x.UsedSource == DuTinh)
		}
	}
	nl.tamTinh = nl.tamTinh || len(p.Supplies.Unassigned) > 0
	for _, x := range p.Wages {
		cong.them(x.AmountVnd, x.WorkerName, x.Source == tiencong.TuGoiY)
	}
	for _, x := range thang.Items {
		dien.them(x.Day, x.Name, x.Status == khoanchi.TamThangCu)
	}
	for _, x := range p.Other {
		khac.them(&x.AmountVnd, "", false)
	}
	for _, x := range p.Bonuses {
		thuong.them(&x.AmountVnd, "", false)
	}
	p.Lines = []DongLai{nl.dong("supplies"), cong.dong("wages"), dien.dong("monthly_expenses"), khac.dong("other_expenses"), thuong.dong("holiday_bonuses")}
	// Có bán mà không ai được tick công thì tiền công là chưa ghi, không phải 0 đồng (ADR-182 điểm 9, thêm ở TKY-17).
	if p.RevenueVnd > 0 && len(p.Wages) == 0 && !p.coTuan {
		p.Lines[1].AmountVnd, p.Lines[1].Status = nil, ConThieu
	}
	for _, g := range []gomKhoan{nl, cong, dien, khac, thuong, mua} {
		if g.err != nil {
			return g.err
		}
	}
	var chi gomKhoan
	p.Status = DaChot
	for _, d := range p.Lines {
		if d.AmountVnd != nil {
			chi.them(d.AmountVnd, "", false)
		}
		if d.Status == ConThieu || (d.Status == TamTinh && p.Status == DaChot) {
			p.Status = d.Status
		}
	}
	if chi.err != nil || p.RevenueVnd < math.MinInt64+chi.tong {
		return fmt.Errorf("tổng tiền chi của ngày vượt giới hạn int64")
	}
	p.ExpenseTotalVnd, p.ProfitVnd = chi.tong, p.RevenueVnd-chi.tong
	p.Supplies.PurchasedTotalVnd = mua.tong
	p.chiaPhanTram(nl.tong)
	return nil
}

func (p *DayProfit) chiaPhanTram(tongDung int64) {
	var co []int
	var phan []int64
	for i, x := range p.Supplies.Items {
		if x.CostVnd != nil {
			co, phan = append(co, i), append(phan, *x.CostVnd)
		}
	}
	if tongDung > 0 {
		for i, pt := range phanTramDu100(phan, tongDung) {
			p.Supplies.Items[co[i]].CostPercent = &pt
		}
	}
	if p.Supplies.PurchasedTotalVnd > 0 {
		phan = phan[:0]
		for _, x := range p.Supplies.Items {
			phan = append(phan, x.PurchasedVnd)
		}
		for i, pt := range phanTramDu100(phan, p.Supplies.PurchasedTotalVnd) {
			if p.Supplies.Items[i].PurchasedVnd > 0 {
				p.Supplies.Items[i].PurchasedPercent = &pt
			}
		}
	}
	if p.RevenueVnd <= 0 {
		return
	}
	mua := phanTramGan(p.Supplies.PurchasedTotalVnd, p.RevenueVnd)
	p.Supplies.PurchasedRevenuePercent = &mua
	co, phan = co[:0], nil
	for i, d := range p.Lines {
		if d.AmountVnd != nil {
			co, phan = append(co, i), append(phan, *d.AmountVnd)
		}
	}
	pts := phanTramCacPhan(append(phan, p.ProfitVnd), p.RevenueVnd)
	for i, dong := range co {
		p.Lines[dong].RevenuePercent = &pts[i]
	}
	p.ProfitPercent = &pts[len(pts)-1]
}

// phanTramCacPhan là phần trăm trên tong > 0 của các khoản và của lãi ở cuối: lãi không âm thì cộng đúng 100, lãi âm thì từng khoản làm tròn
// riêng (ADR-182 điểm 11).
func phanTramCacPhan(phan []int64, tong int64) []int64 {
	if phan[len(phan)-1] >= 0 {
		return phanTramDu100(phan, tong)
	}
	pts := make([]int64, len(phan))
	for i, n := range phan {
		pts[i] = phanTramGan(n, tong)
	}
	return pts
}

// phanTramDu100 chia 100 cho các phần không âm có tổng đúng bằng tong > 0: phần dư vào số lẻ lớn nhất, bằng nhau thì phần đứng trước.
func phanTramDu100(phan []int64, tong int64) []int64 {
	out, du := make([]int64, len(phan)), make([]*big.Int, len(phan))
	thuTu, con := make([]int, len(phan)), int64(100)
	for i, n := range phan {
		q, r := new(big.Int).QuoRem(new(big.Int).Mul(big.NewInt(n), big.NewInt(100)), big.NewInt(tong), new(big.Int))
		out[i], du[i], thuTu[i] = q.Int64(), r, i
		con -= out[i]
	}
	sort.SliceStable(thuTu, func(a, b int) bool { return du[thuTu[a]].Cmp(du[thuTu[b]]) > 0 })
	for i := int64(0); i < con; i++ {
		out[thuTu[i]]++
	}
	return out
}

// phanTramGan làm tròn tới phần trăm gần nhất, nửa thì ra xa 0; tong > 0.
func phanTramGan(so, tong int64) int64 {
	tu := new(big.Int).Mul(big.NewInt(so), big.NewInt(200))
	nua := big.NewInt(tong)
	if so < 0 {
		nua.Neg(nua)
	}
	mau := new(big.Int).Mul(big.NewInt(tong), big.NewInt(2))
	return tu.Quo(tu.Add(tu, nua), mau).Int64()
}

// soNguyenLieuNgay là số đọc từ sổ của một thứ; chữ rỗng và nil là chưa có.
type soNguyenLieuNgay struct {
	ID                       int64
	Ten                      string
	DonVi, DaDung, LuongMua  *string
	ConDung, TungMua         bool
	SoNgayDung               int64
	DungTrongCuaSo, GiaLuong string
	GiaTien, TienMua         int64
}

// tienMotThu tính lượng dùng và tiền của một thứ (ADR-182 điểm 8); co là false khi thứ ấy không có gì để nói trong ngày.
// coLam là ngày có hoá đơn hay có người đi làm: ngày nghỉ không bị trừ nguyên liệu đoán.
func tienMotThu(so soNguyenLieuNgay, coLam bool) (x NguyenLieuNgay, co bool, err error) {
	x = NguyenLieuNgay{SupplyItemID: so.ID, Name: so.Ten, PurchaseUnit: so.DonVi, PurchasedQuantity: so.LuongMua, PurchasedVnd: so.TienMua}
	co = so.TienMua > 0 || so.LuongMua != nil
	var luong *big.Rat
	nguon, thieuGia, thieuLuong := DaGhi, ThieuGia, ThieuLuong
	switch {
	case so.DaDung != nil:
		if luong, err = soThuc(*so.DaDung); err != nil {
			return x, false, err
		}
	case !coLam || !so.ConDung:
		return x, co, nil
	case so.SoNgayDung > 0:
		if luong, err = soThuc(so.DungTrongCuaSo); err != nil {
			return x, false, err
		}
		luong.Quo(luong, big.NewRat(so.SoNgayDung, 1))
		nguon = DuTinh
	case so.TungMua:
		x.Missing = &thieuLuong
		return x, true, nil
	default:
		return x, co, nil
	}
	chuLuong := luong.FloatString(3)
	chuLuong = strings.TrimRight(strings.TrimRight(chuLuong, "0"), ".")
	x.UsedQuantity, x.UsedSource = &chuLuong, &nguon
	if luong.Sign() == 0 {
		khong := int64(0)
		x.CostVnd = &khong
		return x, true, nil
	}
	if so.GiaLuong == "" {
		x.Missing = &thieuGia
		return x, true, nil
	}
	giaLuong, err := soThuc(so.GiaLuong)
	if err != nil {
		return x, false, err
	}
	// Giữ phân số tới phép nhân cuối rồi mới làm tròn nửa lên.
	luong.Mul(luong, new(big.Rat).SetInt64(so.GiaTien)).Quo(luong, giaLuong).Add(luong, big.NewRat(1, 2))
	tien := new(big.Int).Quo(luong.Num(), luong.Denom())
	if !tien.IsInt64() {
		return x, false, fmt.Errorf("tiền nguyên liệu vượt giới hạn int64")
	}
	vnd := tien.Int64()
	x.CostVnd = &vnd
	return x, true, nil
}

func soThuc(s string) (*big.Rat, error) {
	r, ok := new(big.Rat).SetString(s)
	if !ok {
		return nil, fmt.Errorf("số lượng không hợp lệ: %q", s)
	}
	return r, nil
}

func (r repository) docNgayCoLam(ctx context.Context, tu, den string) (map[string]bool, error) {
	rows, err := r.q.DocNgayCoLam(ctx, khoangCoLam{Column1: tu, Column2: den})
	out := make(map[string]bool, len(rows))
	for _, d := range rows {
		out[d] = true
	}
	return out, err
}

// Bốn phép đọc dưới đây chia dòng về đúng ngày của nó; mỗi dòng mang sale_date nằm trong khoảng đang đọc.
func (r repository) docNguyenLieuNgay(ctx context.Context, dsNgay []string, coLam map[string]bool, ngay map[string]*DayProfit) error {
	rows, err := r.q.DocNguyenLieuNgay(ctx, dsNgay)
	if err != nil {
		return err
	}
	for _, d := range rows {
		so := soNguyenLieuNgay{ID: d.ID, Ten: d.Name, DaDung: chuHoacNil(d.DaDung), LuongMua: chuHoacNil(d.LuongMua), ConDung: d.ConDung,
			TungMua: d.TungMua, SoNgayDung: int64(d.SoNgay), DungTrongCuaSo: d.DungTrongCuaSo, GiaLuong: d.GiaLuong, GiaTien: d.GiaTien, TienMua: d.TienMua}
		if d.PurchaseUnit.Valid {
			so.DonVi = &d.PurchaseUnit.String
		}
		x, co, err := tienMotThu(so, coLam[d.SaleDate])
		if err != nil {
			return err
		}
		if co {
			ngay[d.SaleDate].Supplies.Items = append(ngay[d.SaleDate].Supplies.Items, x)
		}
	}
	for _, x := range ngay {
		xepTonTien(x.Supplies.Items)
	}
	return nil
}

// xepTonTien để thứ tốn tiền nhất đứng trước, thứ chưa tính được đứng cuối.
func xepTonTien(out []NguyenLieuNgay) {
	sort.SliceStable(out, func(i, j int) bool {
		a, b := out[i].CostVnd, out[j].CostVnd
		return a != nil && (b == nil || *a > *b)
	})
}

func chuHoacNil(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func (r repository) docMuaChuaGan(ctx context.Context, tu, den string, ngay map[string]*DayProfit) error {
	rows, err := r.q.DocMuaChuaGanNgay(ctx, khoangMuaChuaGan{Column1: tu, Column2: den})
	for _, d := range rows {
		x := ngay[d.SaleDate]
		x.Supplies.Unassigned = append(x.Supplies.Unassigned, MuaChuaGan{ExpenseID: d.ID, CategoryName: d.CategoryName, AmountVnd: d.AmountVnd})
	}
	return err
}

func (r repository) docChiKhacNgay(ctx context.Context, dsNgay []string, ngay map[string]*DayProfit) error {
	rows, err := r.q.DocChiKhacNgay(ctx, dsNgay)
	for _, d := range rows {
		k := KhoanNgay{ExpenseID: d.ID, CategoryID: d.CategoryID, CategoryName: d.CategoryName, TotalVnd: d.AmountVnd, PaidDate: d.PaidDate, SpreadDays: int64(d.SpreadDays),
			AmountVnd: khoanchi.PhanChia(d.AmountVnd, int64(d.NgayThu), int64(d.NgayThu)+1, int64(d.SpreadDays))}
		if d.ItemName.Valid {
			k.ItemName = &d.ItemName.String
		}
		ngay[d.SaleDate].Other = append(ngay[d.SaleDate].Other, k)
	}
	return err
}

func (r repository) docThuongNgay(ctx context.Context, dsNgay []string, ngay map[string]*DayProfit) error {
	rows, err := r.q.DocThuongNgay(ctx, dsNgay)
	for _, d := range rows {
		ngay[d.SaleDate].Bonuses = append(ngay[d.SaleDate].Bonuses, ThuongNgay{HolidayBonusID: d.ID, WorkerName: d.WorkerName, TotalVnd: d.AmountVnd, PaidDate: d.PaidDate, SpreadDays: int64(d.SpreadDays),
			AmountVnd: khoanchi.PhanChia(d.AmountVnd, int64(d.NgayThu), int64(d.NgayThu)+1, int64(d.SpreadDays))})
	}
	return err
}
