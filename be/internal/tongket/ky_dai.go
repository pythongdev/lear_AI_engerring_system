package tongket

import (
	"context"
	"math/big"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// Kỳ dài của trang Tổng kết: tuần, tháng, năm bất kỳ chứa một ngày, cắt ở ngày bán hôm nay (ADR-186 điểm 1–4). Chỉ đọc.

// Nền so sánh hai kỳ: cùng số ngày bán thì so tổng, khác thì so trên mỗi ngày bán (ADR-186 điểm 4).
const (
	SoTong    = "total"
	SoMoiNgay = "per_sale_day"
)

// DauKy là phần đầu chung của mọi cửa đọc theo kỳ (ADR-186 điểm 2).
type DauKy struct {
	Code               string  `json:"code"`
	Date               string  `json:"date"`
	Today              string  `json:"today"`
	From               string  `json:"from"`
	To                 string  `json:"to"`
	End                string  `json:"end"`
	Days               int     `json:"days"`
	SaleDays           int64   `json:"sale_days"`
	PreviousFrom       string  `json:"previous_from"`
	PreviousTo         string  `json:"previous_to"`
	PreviousDays       int     `json:"previous_days"`
	PreviousSaleDays   int64   `json:"previous_sale_days"`
	PreviousComparable bool    `json:"previous_comparable"`
	FirstSaleDate      *string `json:"first_sale_date"`
}

// NgayKy là một ngày của kỳ; WeatherCodes nil là chưa ghi thời tiết.
type NgayKy struct {
	SaleDate     string   `json:"sale_date"`
	TotalVnd     int64    `json:"total_vnd"`
	OrderCount   int64    `json:"order_count"`
	WeatherCodes []string `json:"weather_codes"`
}

// ThangKy gom các ngày của một tháng nằm trong kỳ năm.
type ThangKy struct {
	Month                string `json:"month"`
	To                   string `json:"to"`
	TotalVnd             int64  `json:"total_vnd"`
	OrderCount           int64  `json:"order_count"`
	SaleDays             int64  `json:"sale_days"`
	RevenuePerSaleDayVnd *int64 `json:"revenue_per_sale_day_vnd"`
	// Ba ô lãi là null khi cả tháng nằm trước ngày đầu tiên có số.
	ProfitVnd     *int64  `json:"profit_vnd"`
	ProfitPercent *int64  `json:"profit_percent"`
	ProfitStatus  *string `json:"profit_status"`
}

type SoKyDai struct {
	Revenue              KyRevenue      `json:"revenue"`
	OrderCount           int64          `json:"order_count"`
	RevenuePerSaleDayVnd *int64         `json:"revenue_per_sale_day_vnd"`
	RevenuePerOrderVnd   *int64         `json:"revenue_per_order_vnd"`
	OrdersPerSaleDay     *int64         `json:"orders_per_sale_day"`
	ByChannel            []KenhDoanhThu `json:"by_channel"`
}

type DoiKenh struct {
	GroupCode     string `json:"group_code"`
	ChangePercent *int64 `json:"change_percent"`
}

// DoiKy là phần trăm đổi so với kỳ trước; null khi chưa so được.
type DoiKy struct {
	Basis          string    `json:"basis"`
	RevenuePercent *int64    `json:"revenue_percent"`
	OrderPercent   *int64    `json:"order_percent"`
	ByChannel      []DoiKenh `json:"by_channel"`
}

type NhinChung struct {
	Period         DauKy     `json:"period"`
	Current        SoKyDai   `json:"current"`
	Previous       SoKyDai   `json:"previous"`
	Change         DoiKy     `json:"change"`
	Profit         *LaiKy    `json:"profit"`
	PreviousProfit *LaiKy    `json:"previous_profit"`
	Daily          []NgayKy  `json:"daily"`
	PreviousDaily  []NgayKy  `json:"previous_daily"`
	Monthly        []ThangKy `json:"monthly"`
	Channels       []KenhKy  `json:"channels"`
	Angle          string    `json:"angle"`
	AngleBasis     NenGoc    `json:"angle_basis"`
	ReadAt         time.Time `json:"read_at"`
}

// KiemKy kiểm hình của period và date trước quyền và database.
func KiemKy(period, date string) error {
	switch period {
	case "week", "month", "year":
	default:
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "period"}
	}
	d, err := time.Parse(time.DateOnly, date)
	if err != nil || d.Year() < 2 || d.Format(time.DateOnly) != date {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "date"}
	}
	return nil
}

// khoangKyDai là khoảng của kỳ chứa date, tới hết kỳ hoặc hôm nay. Kỳ trước dùng đúng phép cắt của khoangKy (ADR-149 điểm 2).
func khoangKyDai(period, date, homNay string) (out DauKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	if date > homNay {
		return out, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "date"}
	}
	d, err := time.Parse(time.DateOnly, date)
	if err != nil {
		return out, err
	}
	var het time.Time
	switch period {
	case "week":
		het = d.AddDate(0, 0, (7-int(d.Weekday()))%7)
	case "month":
		het = time.Date(d.Year(), d.Month()+1, 0, 0, 0, 0, 0, time.UTC)
	case "year":
		het = time.Date(d.Year(), 12, 31, 0, 0, 0, 0, time.UTC)
	}
	out = DauKy{Code: period, Date: date, Today: homNay, End: het.Format(time.DateOnly)}
	out.To = min(out.End, homNay)
	if period == "year" {
		den, e := time.Parse(time.DateOnly, out.To)
		if e != nil {
			return out, e
		}
		tu := time.Date(d.Year(), 1, 1, 0, 0, 0, 0, time.UTC)
		truoc, cuoiTruoc := tu.AddDate(-1, 0, 0), tu.AddDate(0, 0, -1)
		out.From, out.Days = tu.Format(time.DateOnly), den.YearDay()
		out.PreviousFrom = truoc.Format(time.DateOnly)
		out.PreviousTo = min(truoc.AddDate(0, 0, out.Days-1).Format(time.DateOnly), cuoiTruoc.Format(time.DateOnly))
	} else {
		ky, e := khoangKy(period, out.To)
		if e != nil {
			return out, e
		}
		out.From, out.Days, out.PreviousFrom, out.PreviousTo = ky.From, ky.Days, ky.PreviousFrom, ky.PreviousTo
	}
	out.PreviousDays, err = soNgay(out.PreviousFrom, out.PreviousTo)
	return out, err
}

func soNgay(tu, den string) (int, error) {
	a, err := time.Parse(time.DateOnly, tu)
	if err != nil {
		return 0, err
	}
	b, err := time.Parse(time.DateOnly, den)
	return int(b.Sub(a).Hours()/24) + 1, err
}

// KyDai là phần đầu của kỳ kèm từng ngày của hai kỳ, để cửa khác khỏi đọc lại.
type KyDai struct {
	Dau        DauKy
	Nay, Truoc []NgayKy
}

// DocDauKy đọc phần đầu chung trong giao dịch của bên gọi; period và date đã qua KiemKy.
func DocDauKy(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out KyDai, err error) {
	repo := newRepository(tx)
	homNay, err := repo.ngay(ctx, moc)
	if err != nil {
		return out, err
	}
	if out.Dau, err = khoangKyDai(period, date, homNay); err != nil {
		return out, err
	}
	if out.Dau.FirstSaleDate, err = repo.docNgayDauCoSo(ctx); err != nil {
		return out, err
	}
	if out.Nay, err = repo.docTungNgay(ctx, out.Dau.From, out.Dau.To); err != nil {
		return out, err
	}
	if out.Truoc, err = repo.docTungNgay(ctx, out.Dau.PreviousFrom, out.Dau.PreviousTo); err != nil {
		return out, err
	}
	out.Dau.SaleDays, out.Dau.PreviousSaleDays = soNgayBan(out.Nay), soNgayBan(out.Truoc)
	// Kỳ trước chỉ so được khi máy đã có số từ ngày đầu của nó: nửa kỳ đem so với cả kỳ là kết luận sai (ADR-186 điểm 4).
	out.Dau.PreviousComparable = out.Dau.FirstSaleDate != nil && *out.Dau.FirstSaleDate <= out.Dau.PreviousFrom &&
		out.Dau.PreviousSaleDays > 0
	return out, nil
}

// soNgayBan đếm ngày có ít nhất một hoá đơn; ngày chỉ có hoàn tiền không phải ngày bán.
func soNgayBan(ds []NgayKy) (n int64) {
	for _, x := range ds {
		if x.OrderCount > 0 {
			n++
		}
	}
	return n
}

// DocNhinChung đọc khối Nhìn chung của một kỳ trong một giao dịch.
func (s *Service) DocNhinChung(ctx context.Context, nguoi int64, period, date string) (out NhinChung, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out, e = docNhinChung(ctx, tx, moc, period, date)
		return e
	})
	return out, err
}

func docNhinChung(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out NhinChung, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	out.ReadAt, out.Period, out.Daily, out.PreviousDaily = moc, ky.Dau, ky.Nay, ky.Truoc
	repo := newRepository(tx)
	if out.Current, err = repo.docSoKyDai(ctx, ky.Dau.From, ky.Dau.To, ky.Dau.SaleDays); err != nil {
		return out, err
	}
	if out.Previous, err = repo.docSoKyDai(ctx, ky.Dau.PreviousFrom, ky.Dau.PreviousTo, ky.Dau.PreviousSaleDays); err != nil {
		return out, err
	}
	lai, err := DocLaiCacNgay(ctx, tx, ky.Dau.From, ky.Dau.To, ky.Dau.FirstSaleDate)
	if err != nil {
		return out, err
	}
	laiTruoc, err := DocLaiCacNgay(ctx, tx, ky.Dau.PreviousFrom, ky.Dau.PreviousTo, ky.Dau.FirstSaleDate)
	if err != nil {
		return out, err
	}
	out.Change = doiKy(out.Period, out.Current, out.Previous)
	out.Channels = kenhKy(out.Current, out.Change)
	if out.AngleBasis.To, err = ngayXong(ky.Dau, moc); err != nil {
		return out, err
	}
	out.AngleBasis.Percent = doiNgayXong(ky, out.AngleBasis.To)
	out.Angle = gocBanHang(out.AngleBasis.Percent)
	if out.Profit, err = GopLai(lai); err != nil {
		return out, err
	}
	if out.PreviousProfit, err = GopLai(laiTruoc); err != nil {
		return out, err
	}
	out.Monthly = []ThangKy{}
	if period == "year" {
		out.Monthly = gomThang(out.Daily)
		err = laiTungThang(out.Monthly, lai)
	}
	return out, err
}

func (r repository) docSoKyDai(ctx context.Context, tu, den string, ngayBan int64) (SoKyDai, error) {
	so, err := r.docKhoang(ctx, tu, den)
	if err != nil {
		return SoKyDai{}, err
	}
	return SoKyDai{Revenue: so.Revenue, OrderCount: so.OrderCount, ByChannel: so.ByChannel,
		RevenuePerSaleDayVnd: ChiaTron(so.Revenue.TotalVnd, ngayBan), RevenuePerOrderVnd: ChiaTron(so.Revenue.TotalVnd, so.OrderCount),
		OrdersPerSaleDay: ChiaTron(so.OrderCount, ngayBan)}, nil
}

// ChiaTron làm tròn tới số nguyên gần nhất, nửa thì ra xa 0; mẫu không dương thì nil.
func ChiaTron(tu, mau int64) *int64 {
	if mau <= 0 {
		return nil
	}
	n := new(big.Int).Mul(big.NewInt(tu), big.NewInt(2))
	if tu < 0 {
		n.Sub(n, big.NewInt(mau))
	} else {
		n.Add(n, big.NewInt(mau))
	}
	kq := n.Quo(n, new(big.Int).Mul(big.NewInt(mau), big.NewInt(2))).Int64()
	return &kq
}

// PhanTramDoi so a trên n phần với b trên m phần: (a/n − b/m) ÷ (b/m), phần trăm nguyên, nửa ra xa 0. nil khi b, n hay m không dương.
func PhanTramDoi(a, n, b, m int64) *int64 {
	if b <= 0 || n <= 0 || m <= 0 {
		return nil
	}
	mau := new(big.Int).Mul(big.NewInt(b), big.NewInt(n))
	tu := new(big.Int).Mul(big.NewInt(a), big.NewInt(m))
	tu.Sub(tu, mau).Mul(tu, big.NewInt(200))
	if tu.Sign() < 0 {
		tu.Sub(tu, mau)
	} else {
		tu.Add(tu, mau)
	}
	tu.Quo(tu, mau.Mul(mau, big.NewInt(2)))
	if !tu.IsInt64() {
		return nil
	}
	kq := tu.Int64()
	return &kq
}

func doiKy(dau DauKy, nay, truoc SoKyDai) DoiKy {
	out := DoiKy{Basis: SoTong, ByChannel: make([]DoiKenh, 0, len(nay.ByChannel))}
	n, m := int64(1), int64(1)
	if dau.SaleDays != dau.PreviousSaleDays {
		out.Basis, n, m = SoMoiNgay, dau.SaleDays, dau.PreviousSaleDays
	}
	soDuoc := dau.PreviousComparable && dau.SaleDays > 0
	if soDuoc {
		out.RevenuePercent = PhanTramDoi(nay.Revenue.TotalVnd, n, truoc.Revenue.TotalVnd, m)
		out.OrderPercent = PhanTramDoi(nay.OrderCount, n, truoc.OrderCount, m)
	}
	for i, k := range nay.ByChannel {
		d := DoiKenh{GroupCode: k.GroupCode}
		if soDuoc {
			d.ChangePercent = PhanTramDoi(k.TotalVnd, n, truoc.ByChannel[i].TotalVnd, m)
		}
		out.ByChannel = append(out.ByChannel, d)
	}
	return out
}

// gomThang cộng các ngày đã đọc theo tháng, nên tổng các tháng luôn bằng tổng các ngày.
func gomThang(ngay []NgayKy) []ThangKy {
	out := []ThangKy{}
	for _, x := range ngay {
		dau := x.SaleDate[:8] + "01"
		if len(out) == 0 || out[len(out)-1].Month != dau {
			out = append(out, ThangKy{Month: dau})
		}
		t := &out[len(out)-1]
		t.To = x.SaleDate
		t.TotalVnd += x.TotalVnd
		t.OrderCount += x.OrderCount
		if x.OrderCount > 0 {
			t.SaleDays++
		}
	}
	for i := range out {
		out[i].RevenuePerSaleDayVnd = ChiaTron(out[i].TotalVnd, out[i].SaleDays)
	}
	return out
}

// laiTungThang gộp lãi các ngày của từng tháng bằng đúng phép gộp của cả kỳ, nên tháng ở kỳ năm và trang của tháng ấy nói một số.
func laiTungThang(thang []ThangKy, ngay []DayProfit) error {
	for i := range thang {
		n := 0
		for n < len(ngay) && ngay[n].SaleDate <= thang[i].To {
			n++
		}
		lai, err := GopLai(ngay[:n])
		if err != nil {
			return err
		}
		ngay = ngay[n:]
		if lai != nil {
			thang[i].ProfitVnd, thang[i].ProfitPercent, thang[i].ProfitStatus = &lai.ProfitVnd, lai.ProfitPercent, &lai.Status
		}
	}
	return nil
}

// docTuanTruoc đọc số đơn của ngày và số của cùng thứ tuần trước, cùng phép với từng ngày của kỳ dài.
func (r repository) docTuanTruoc(ctx context.Context, ngay string) (int64, TuanTruoc, error) {
	d, err := time.Parse(time.DateOnly, ngay)
	if err != nil {
		return 0, TuanTruoc{}, err
	}
	cu := d.AddDate(0, 0, -7).Format(time.DateOnly)
	ds, err := r.docTungNgay(ctx, cu, ngay)
	if err != nil {
		return 0, TuanTruoc{}, err
	}
	dau, cuoi := ds[0], ds[len(ds)-1]
	return cuoi.OrderCount, TuanTruoc{SaleDate: cu, TotalVnd: dau.TotalVnd, OrderCount: dau.OrderCount, RevenuePercent: PhanTramDoi(cuoi.TotalVnd, 1, dau.TotalVnd, 1)}, nil
}
