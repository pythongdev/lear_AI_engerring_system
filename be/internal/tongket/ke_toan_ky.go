package tongket

import (
	"context"
	"fmt"
	"slices"
	"time"

	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhipngay"
	"github.com/jackc/pgx/v5"
)

// TKY-24 — khối Kế toán (ADR-187 điểm 3, 5, 9). Chỉ gom số đã ghi: không thuế suất, không số thuế, không nói quán phải mở sổ nào. Không tên người.

// Ba trạng thái két của một ngày. Đóng không đếm là một kết cục riêng, không bao giờ là khớp hay lệch (I-021).
const (
	KetDaDoiSoat = "reconciled"
	KetKhongDem  = "uncounted"
	KetChuaXong  = "open"
	ngayNeuTen   = 5 // số ngày gần nhất nêu ở mỗi nhóm
)

const (
	ChiLoai    = "category"
	ChiTraMoi  = "supplier_payment"
	ChiTamUng  = "advance"
	ChiThuong  = "bonus"
	ChiTraCong = "wages"
)

type NgayKeToan struct {
	SaleDate    string `json:"sale_date"`
	OrderCount  int64  `json:"order_count"`
	SalesVnd    int64  `json:"sales_vnd"`
	RefundsVnd  int64  `json:"refunds_vnd"`
	RevenueVnd  int64  `json:"revenue_vnd"`
	CashVnd     int64  `json:"cash_vnd"`
	TransferVnd int64  `json:"transfer_vnd"`
	DebtVnd     int64  `json:"debt_vnd"`
	TillVnd     int64  `json:"till_vnd"`
	OwnVnd      int64  `json:"own_vnd"`
	TillStatus  string `json:"till_status"`
	// null khi ngày chưa đối soát: không có số đếm thì không có số lệch.
	GapVnd *int64 `json:"gap_vnd"`

	ckVao, ckRa int64
}

type NgayLech struct {
	SaleDate string `json:"sale_date"`
	GapVnd   int64  `json:"gap_vnd"`
}

// KetKy chỉ xét ngày bán đã xong. Matched, Off, Uncounted và Open cộng lại đúng bằng Days.
type KetKy struct {
	Days          int64      `json:"days"`
	MatchedDays   int64      `json:"matched_days"`
	OffDays       int64      `json:"off_days"`
	UncountedDays int64      `json:"uncounted_days"`
	OpenDays      int64      `json:"open_days"`
	AttentionDays int64      `json:"attention_days"`
	GapVnd        int64      `json:"gap_vnd"`
	Off           []NgayLech `json:"off"`
	UncountedOn   []string   `json:"uncounted_on"`
	OpenOn        []string   `json:"open_on"`
}

// TienVaoKy: ba phần cộng lại đúng bằng SalesVnd, tiền bán trước khi trừ hoàn.
type TienVaoKy struct {
	SalesVnd        int64  `json:"sales_vnd"`
	CashVnd         int64  `json:"cash_vnd"`
	TransferVnd     int64  `json:"transfer_vnd"`
	DebtVnd         int64  `json:"debt_vnd"`
	CashPercent     *int64 `json:"cash_percent"`
	TransferPercent *int64 `json:"transfer_percent"`
	RefundsVnd      int64  `json:"refunds_vnd"`
	BankInVnd       int64  `json:"bank_in_vnd"`
	BankOutVnd      int64  `json:"bank_out_vnd"`
}

type KhoanDaChi struct {
	Code              string  `json:"code"`
	ExpenseCategoryID *int64  `json:"expense_category_id"`
	Name              *string `json:"name"`
	FromTill          bool    `json:"from_till"`
	AmountVnd         int64   `json:"amount_vnd"`
}

type TienRaKy struct {
	Items    []KhoanDaChi `json:"items"`
	TillVnd  int64        `json:"till_vnd"`
	OwnVnd   int64        `json:"own_vnd"`
	TotalVnd int64        `json:"total_vnd"`
}

// ConLaiKy tính tới hết ngày AsOf. Tạm ứng là số đã đưa trong kỳ, trừ dần vào tiền công nên không phải một khoản nợ còn lại.
type ConLaiKy struct {
	AsOf            string  `json:"as_of"`
	CustomerDebtVnd int64   `json:"customer_debt_vnd"`
	CustomerDebts   int64   `json:"customer_debts"`
	OldestDebtDate  *string `json:"oldest_debt_date"`
	PrepaidVnd      int64   `json:"prepaid_vnd"`
	PrepaidOrders   int64   `json:"prepaid_orders"`
	SupplierDebtVnd int64   `json:"supplier_debt_vnd"`
	AdvancesVnd     int64   `json:"advances_vnd"`
}

type ThangThu struct {
	Month      string `json:"month"`
	RevenueVnd int64  `json:"revenue_vnd"`
}

// QuyKy: LateStart là máy chưa có số từ đầu quý, Running là quý chưa hết; cả hai đều chưa phải số của trọn quý.
type QuyKy struct {
	Quarter    int64      `json:"quarter"`
	From       string     `json:"from"`
	To         string     `json:"to"`
	LateStart  bool       `json:"late_start"`
	Running    bool       `json:"running"`
	RevenueVnd int64      `json:"revenue_vnd"`
	Months     []ThangThu `json:"months"`
}

type NamKeToan struct {
	Year       int64   `json:"year"`
	RevenueVnd int64   `json:"revenue_vnd"`
	Quarters   []QuyKy `json:"quarters"`
}

type KeToanKy struct {
	Period   DauKy        `json:"period"`
	Profit   *LaiKy       `json:"profit"`
	Till     KetKy        `json:"till"`
	Received TienVaoKy    `json:"received"`
	Spent    TienRaKy     `json:"spent"`
	Open     ConLaiKy     `json:"open"`
	Year     NamKeToan    `json:"year"`
	Days     []NgayKeToan `json:"days"`
	Angle    string       `json:"angle"`
	ReadAt   time.Time    `json:"read_at"`
}

func (s *Service) DocKeToan(ctx context.Context, nguoi int64, period, date string) (out KeToanKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docKeToan(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docKeToan(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out KeToanKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	d, repo := ky.Dau, newRepository(tx)
	out = KeToanKy{Period: d, ReadAt: moc}
	xong := d.To
	if d.To == d.Today && !nhipngay.HetGioBan(moc) {
		if xong, err = congNgay(d.To, -1); err != nil {
			return out, err
		}
	}
	if out.Days, err = repo.docKeToanNgay(ctx, d.From, d.To); err != nil {
		return out, err
	}
	out.Till, out.Received = ketKy(out.Days, xong), tienVao(out.Days)
	out.Angle = gocKeToan(out.Till)
	if tong := out.Received.CashVnd + out.Received.TransferVnd + out.Received.DebtVnd; tong != out.Received.SalesVnd {
		return out, fmt.Errorf("tiền bán %s–%s: %d, cộng ba cách trả ra %d", d.From, d.To, out.Received.SalesVnd, tong)
	}
	lai, err := DocLaiCacNgay(ctx, tx, d.From, d.To, d.FirstSaleDate)
	if err != nil {
		return out, err
	}
	if out.Profit, err = GopLai(lai); err != nil {
		return out, err
	}
	if out.Spent, err = repo.docTienRa(ctx, out.Profit, d); err != nil {
		return out, err
	}
	if out.Open, err = repo.docConLai(ctx, d.To); err != nil {
		return out, err
	}
	for _, x := range out.Spent.Items {
		if x.Code == ChiTamUng {
			out.Open.AdvancesVnd = x.AmountVnd
		}
	}
	out.Year, err = repo.docNamKeToan(ctx, d)
	return out, err
}

func ketKy(ngay []NgayKeToan, xong string) KetKy {
	out := KetKy{Off: []NgayLech{}, UncountedOn: []string{}, OpenOn: []string{}}
	for _, x := range slices.Backward(ngay) {
		// Ngày không bán mà không ai đóng thì không có gì phải đếm.
		if x.SaleDate > xong || x.OrderCount == 0 && x.TillStatus == KetChuaXong {
			continue
		}
		out.Days++
		switch {
		case x.TillStatus == KetKhongDem:
			out.UncountedDays++
			if len(out.UncountedOn) < ngayNeuTen {
				out.UncountedOn = append(out.UncountedOn, x.SaleDate)
			}
		case x.GapVnd == nil:
			out.OpenDays++
			if len(out.OpenOn) < ngayNeuTen {
				out.OpenOn = append(out.OpenOn, x.SaleDate)
			}
		case *x.GapVnd == 0:
			out.MatchedDays++
		default:
			out.OffDays++
			out.GapVnd += *x.GapVnd
			if len(out.Off) < ngayNeuTen {
				out.Off = append(out.Off, NgayLech{x.SaleDate, *x.GapVnd})
			}
		}
	}
	out.AttentionDays = out.OffDays + out.OpenDays
	return out
}

func tienVao(ngay []NgayKeToan) (out TienVaoKy) {
	for _, x := range ngay {
		out.SalesVnd += x.SalesVnd
		out.CashVnd += x.CashVnd
		out.TransferVnd += x.TransferVnd
		out.DebtVnd += x.DebtVnd
		out.RefundsVnd += x.RefundsVnd
		out.BankInVnd += x.ckVao
		out.BankOutVnd += x.ckRa
	}
	if out.SalesVnd > 0 {
		mat, ck := phanTramGan(out.CashVnd, out.SalesVnd), phanTramGan(out.TransferVnd, out.SalesVnd)
		out.CashPercent, out.TransferPercent = &mat, &ck
	}
	return out
}

// docTienRa: tiền đã trả trong kỳ. Máy không ghi lúc trả công nên coi công của kỳ đã trả đủ bằng tiền riêng, trừ phần đã tạm ứng từ két, như phép lãi thành tiền.
func (r repository) docTienRa(ctx context.Context, lai *LaiKy, d DauKy) (TienRaKy, error) {
	out := TienRaKy{Items: []KhoanDaChi{}}
	loai, err := r.q.DocChiTheoLoai(ctx, thamChiLoai{Column1: d.From, Column2: d.To})
	if err != nil {
		return out, err
	}
	for _, x := range loai {
		out.Items = append(out.Items, KhoanDaChi{ChiLoai, &x.ID, &x.Name, x.PaidFromTill, x.Tien})
	}
	chi, err := r.q.DocTienChiKy(ctx, thamTienChi{Column1: d.From, Column2: d.To})
	if err != nil {
		return out, err
	}
	var ung int64
	for _, x := range chi {
		if x.Khoan != ChiTraMoi && x.Khoan != ChiTamUng && x.Khoan != ChiThuong {
			continue
		}
		if x.Khoan == ChiTamUng {
			ung += x.Tien
		}
		out.Items = append(out.Items, KhoanDaChi{Code: x.Khoan, FromTill: x.TuKet, AmountVnd: x.Tien})
	}
	if lai != nil {
		if cong, _, co := tienKhoan(lai, KhoanCong); co && cong > ung {
			out.Items = append(out.Items, KhoanDaChi{Code: ChiTraCong, AmountVnd: cong - ung})
		}
	}
	slices.SortStableFunc(out.Items, func(a, b KhoanDaChi) int { return int(min(max(b.AmountVnd-a.AmountVnd, -1), 1)) })
	for _, x := range out.Items {
		if x.FromTill {
			out.TillVnd += x.AmountVnd
		} else {
			out.OwnVnd += x.AmountVnd
		}
	}
	out.TotalVnd = out.TillVnd + out.OwnVnd
	return out, nil
}

func (r repository) docConLai(ctx context.Context, ngay string) (ConLaiKy, error) {
	x, err := r.q.DocPhaiThuTra(ctx, ngay)
	return ConLaiKy{AsOf: ngay, CustomerDebtVnd: x.NoKhach, CustomerDebts: x.SoNo, OldestDebtDate: chuHoacNil(x.NoTu), PrepaidVnd: x.TraTruoc, PrepaidOrders: x.SoTraTruoc, SupplierDebtVnd: x.NoMoi}, err
}

// docNamKeToan gom tiền bán từ đầu năm của ngày cuối kỳ tới ngày ấy, theo tháng rồi theo quý, bằng đúng phép của từng ngày.
func (r repository) docNamKeToan(ctx context.Context, d DauKy) (NamKeToan, error) {
	den, err := time.Parse(time.DateOnly, d.To)
	out := NamKeToan{Year: int64(den.Year()), Quarters: []QuyKy{}}
	if err != nil || d.FirstSaleDate == nil || *d.FirstSaleDate > d.To {
		return out, err
	}
	dauNam := time.Date(den.Year(), 1, 1, 0, 0, 0, 0, time.UTC)
	ngay, err := r.docTungNgay(ctx, max(dauNam.Format(time.DateOnly), *d.FirstSaleDate), d.To)
	if err != nil {
		return out, err
	}
	for q := range 4 {
		dau := dauNam.AddDate(0, 3*q, 0)
		tu, het := dau.Format(time.DateOnly), dau.AddDate(0, 3, -1).Format(time.DateOnly)
		if tu > d.To || het < *d.FirstSaleDate {
			continue
		}
		quy := QuyKy{Quarter: int64(q + 1), From: max(tu, *d.FirstSaleDate), To: min(het, d.To), LateStart: tu < *d.FirstSaleDate, Running: het >= d.Today || het > d.To, Months: []ThangThu{}}
		for _, x := range ngay {
			if x.SaleDate < quy.From || x.SaleDate > quy.To {
				continue
			}
			if n := len(quy.Months); n == 0 || quy.Months[n-1].Month != x.SaleDate[:7] {
				quy.Months = append(quy.Months, ThangThu{Month: x.SaleDate[:7]})
			}
			quy.Months[len(quy.Months)-1].RevenueVnd += x.TotalVnd
		}
		for _, m := range quy.Months {
			quy.RevenueVnd += m.RevenueVnd
		}
		out.RevenueVnd += quy.RevenueVnd
		out.Quarters = append(out.Quarters, quy)
	}
	return out, nil
}

func (r repository) docKeToanNgay(ctx context.Context, from, to string) ([]NgayKeToan, error) {
	rows, err := r.q.DocKeToanNgay(ctx, thamKeToanNgay{Column1: from, Column2: to})
	out := make([]NgayKeToan, 0, len(rows))
	for _, x := range rows {
		y := NgayKeToan{SaleDate: x.SaleDate, OrderCount: x.SoDon, SalesVnd: x.TienBan, RefundsVnd: x.Hoan, RevenueVnd: x.TienBan - x.Hoan, CashVnd: x.TienMat, TransferVnd: x.ChuyenKhoan,
			DebtVnd: x.KhachNo, TillVnd: x.TuKet, OwnVnd: x.TienRieng, TillStatus: x.Ket, ckVao: x.CkVao, ckRa: x.CkRa}
		if x.Ket == KetDaDoiSoat {
			y.GapVnd = &x.Lech
		}
		out = append(out, y)
	}
	return out, err
}
