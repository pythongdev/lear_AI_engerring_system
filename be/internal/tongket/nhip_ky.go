package tongket

import (
	"context"
	"math/big"
	"slices"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhipngay"
	"github.com/jackc/pgx/v5"
)

// TKY-06 — khối Thời tiết, thứ và giờ (ADR-186 điểm 6). Chỉ đọc.

const (
	// NgayTroiToiThieu là số ngày cùng một loại thời tiết phải có mới ra kết luận.
	NgayTroiToiThieu = 3
	// NgayNenTuan là số ngày gần nhất dùng cho kỳ tuần: bảy ngày thì mỗi thứ chỉ có một lần.
	NgayNenTuan = 28
	soOGio      = 10
)

var maTroi = []string{"nang", "mua", "ret", "nom", "gio_to"}

// NenNhip là khoảng ngày thật sự dùng để tính, có thể khác khoảng của kỳ.
type NenNhip struct {
	From     string `json:"from"`
	To       string `json:"to"`
	SaleDays int64  `json:"sale_days"`
	// Ngày bán chưa ai ghi thời tiết; đã ghi mà không tick ô nào thì không nằm ở đây.
	DaysWithoutWeather int64 `json:"days_without_weather"`
	MinWeatherDays     int64 `json:"min_weather_days"`
}

// TroiKy là một loại thời tiết. Ba số sau null khi chưa đủ ngày; phần trăm so với trung bình các ngày cùng thứ trong khoảng.
type TroiKy struct {
	Code             string `json:"code"`
	Days             int64  `json:"days"`
	RevenuePerDayVnd *int64 `json:"revenue_per_day_vnd"`
	RevenuePercent   *int64 `json:"revenue_percent"`
	DeliveryPercent  *int64 `json:"delivery_percent"`
}

// ThuKy là một thứ trong tuần, 1 là thứ Hai. Orders là số đơn trung bình mỗi nửa giờ, rỗng khi khoảng không có ngày bán nào vào thứ ấy.
type ThuKy struct {
	Weekday          int     `json:"weekday"`
	Days             int64   `json:"days"`
	RevenuePerDayVnd *int64  `json:"revenue_per_day_vnd"`
	Orders           []int64 `json:"orders"`
}

type DinhGio struct {
	Weekday int    `json:"weekday"`
	Start   string `json:"start"`
	Orders  int64  `json:"orders"`
}

type NhipKy struct {
	Period     DauKy    `json:"period"`
	Sample     NenNhip  `json:"sample"`
	Weather    []TroiKy `json:"weather"`
	Weekdays   []ThuKy  `json:"weekdays"`
	SlotStarts []string `json:"slot_starts"`
	// Thứ bán nhiều tiền nhất một ngày và ô đông nhất; null khi chưa có gì để so.
	BusiestWeekday *int      `json:"busiest_weekday"`
	BusiestSlot    *DinhGio  `json:"busiest_slot"`
	PeakFrom       *string   `json:"peak_from"`
	PeakTo         *string   `json:"peak_to"`
	QuietFrom      *string   `json:"quiet_from"`
	ReadAt         time.Time `json:"read_at"`
}

// ngayNhip là một ngày bán đã đủ số để tính nhịp.
type ngayNhip struct {
	NgayKy
	thu  int
	giao int64
	gio  [soOGio]int64
}

func (s *Service) DocNhipKy(ctx context.Context, nguoi int64, period, date string) (out NhipKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docNhipKy(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docNhipKy(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out NhipKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	tu, den, err := khoangNhip(ky.Dau, nhipngay.HetGioBan(moc))
	if err != nil {
		return out, err
	}
	ds := []ngayNhip{}
	if tu <= den {
		if ds, err = newRepository(tx).docNgayNhip(ctx, tu, den); err != nil {
			return out, err
		}
	}
	out = tinhNhip(ds)
	out.Period, out.Sample.From, out.Sample.To, out.ReadAt = ky.Dau, tu, den, moc
	return out, nil
}

// khoangNhip chọn khoảng để tính. Hôm nay chưa hết giờ bán thì đứng ngoài: nửa buổi đem chung với cả ngày thì kéo thứ ấy xuống.
func khoangNhip(k DauKy, hetGio bool) (tu, den string, err error) {
	cuoi, err := time.Parse(time.DateOnly, k.To)
	if err != nil {
		return "", "", err
	}
	if k.To == k.Today && !hetGio {
		cuoi = cuoi.AddDate(0, 0, -1)
	}
	tu, den = k.From, cuoi.Format(time.DateOnly)
	if k.Code == "week" {
		tu = cuoi.AddDate(0, 0, 1-NgayNenTuan).Format(time.DateOnly)
	}
	return tu, den, nil
}

// docNgayNhip trả các ngày có bán của khoảng, bỏ ngày nghỉ.
func (r repository) docNgayNhip(ctx context.Context, tu, den string) ([]ngayNhip, error) {
	ngay, err := r.docTungNgay(ctx, tu, den)
	if err != nil {
		return nil, err
	}
	out, o := []ngayNhip{}, map[string]int{}
	for _, x := range ngay {
		if x.OrderCount == 0 {
			continue
		}
		d, e := time.Parse(time.DateOnly, x.SaleDate)
		if e != nil {
			return nil, e
		}
		o[x.SaleDate] = len(out)
		out = append(out, ngayNhip{NgayKy: x, thu: (int(d.Weekday()) + 6) % 7})
	}
	giao, err := r.docGiaoKy(ctx, tu, den)
	if err != nil {
		return nil, err
	}
	for d, n := range giao {
		if i, co := o[d]; co {
			out[i].giao = n
		}
	}
	gio, err := r.docGioKy(ctx, tu, den)
	if err != nil {
		return nil, err
	}
	for _, g := range gio {
		if i, co := o[g.ngay]; co && g.o >= 0 && g.o < soOGio {
			out[i].gio[g.o] = g.so
		}
	}
	return out, nil
}

func tinhNhip(ds []ngayNhip) NhipKy {
	out := NhipKy{Sample: NenNhip{SaleDays: int64(len(ds)), MinWeatherDays: NgayTroiToiThieu}, Weather: []TroiKy{}, SlotStarts: nhipngay.CacO()}
	var ngay, tien, giao [7]int64
	var gio [7][soOGio]int64
	var caKhoang [soOGio]int64
	for _, d := range ds {
		ngay[d.thu]++
		tien[d.thu] += d.TotalVnd
		giao[d.thu] += d.giao
		for i, n := range d.gio {
			gio[d.thu][i] += n
			caKhoang[i] += n
		}
		if d.WeatherCodes == nil {
			out.Sample.DaysWithoutWeather++
		}
	}
	for _, ma := range maTroi {
		if t := tinhTroi(ma, ds, ngay, tien, giao); t.Days > 0 {
			out.Weather = append(out.Weather, t)
		}
	}
	var caoTien, caoGio *big.Rat
	for w := range 7 {
		t := ThuKy{Weekday: w + 1, Days: ngay[w], RevenuePerDayVnd: ChiaTron(tien[w], ngay[w]), Orders: []int64{}}
		if ngay[w] > 0 {
			if tb := big.NewRat(tien[w], ngay[w]); caoTien == nil || tb.Cmp(caoTien) > 0 {
				thu := w + 1
				caoTien, out.BusiestWeekday = tb, &thu
			}
			for i, n := range gio[w] {
				t.Orders = append(t.Orders, *ChiaTron(n, ngay[w]))
				if tb := big.NewRat(n, ngay[w]); n > 0 && (caoGio == nil || tb.Cmp(caoGio) > 0) {
					caoGio, out.BusiestSlot = tb, &DinhGio{Weekday: w + 1, Start: out.SlotStarts[i], Orders: *ChiaTron(n, ngay[w])}
				}
			}
		}
		out.Weekdays = append(out.Weekdays, t)
	}
	out.PeakFrom, out.PeakTo, out.QuietFrom = nhipngay.KhoangDong(caKhoang)
	return out
}

// tinhTroi so tổng thật của các ngày có loại thời tiết ấy với tổng nếu ngày nào cũng bán bằng trung bình của thứ mình, nên mưa toàn rơi vào thứ
// Hai không biến thứ Hai vắng thành lỗi của mưa.
func tinhTroi(ma string, ds []ngayNhip, ngay, tien, giao [7]int64) TroiKy {
	out := TroiKy{Code: ma}
	var coTien, coGiao int64
	canTien, canGiao := new(big.Rat), new(big.Rat)
	for _, d := range ds {
		if !slices.Contains(d.WeatherCodes, ma) {
			continue
		}
		out.Days++
		coTien += d.TotalVnd
		coGiao += d.giao
		canTien.Add(canTien, big.NewRat(tien[d.thu], ngay[d.thu]))
		canGiao.Add(canGiao, big.NewRat(giao[d.thu], ngay[d.thu]))
	}
	if out.Days < NgayTroiToiThieu {
		return out
	}
	out.RevenuePerDayVnd = ChiaTron(coTien, out.Days)
	out.RevenuePercent, out.DeliveryPercent = lechPhanTram(coTien, canTien), lechPhanTram(coGiao, canGiao)
	return out
}

// lechPhanTram là (co − can) ÷ can, phần trăm nguyên, nửa ra xa 0; nil khi can không dương.
func lechPhanTram(co int64, can *big.Rat) *int64 {
	if can.Sign() <= 0 {
		return nil
	}
	return phanTramDoi(new(big.Rat).SetInt64(co), can)
}

// phanTramDoi đòi cu dương; nil khi kết quả vượt int64.
func phanTramDoi(moi, cu *big.Rat) *int64 {
	x := new(big.Rat).Sub(moi, cu)
	return lamTronXa(x.Quo(x, cu).Mul(x, big.NewRat(100, 1)))
}

// lamTronXa làm tròn về số nguyên, nửa ra xa 0; nil khi vượt int64.
func lamTronXa(x *big.Rat) *int64 {
	nua := big.NewRat(1, 2)
	if x.Sign() < 0 {
		nua.Neg(nua)
	}
	y := new(big.Rat).Add(x, nua)
	kq := new(big.Int).Quo(y.Num(), y.Denom())
	if !kq.IsInt64() {
		return nil
	}
	n := kq.Int64()
	return &n
}
