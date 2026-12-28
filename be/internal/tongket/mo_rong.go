package tongket

import (
	"context"
	"slices"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhipngay"
	"github.com/jackc/pgx/v5"
)

// TKY-15 — khối Có nên mở rộng chưa (ADR-186 điểm 6, 7; shop-facts §8.6 điểm 24, 32). Chỉ đọc, chỉ con số, không mang tên người.

// Năm mốc chủ quán đã nhận.
const (
	MocKinPhanTram = 50 // kín bàn ít nhất chừng này phần trăm số ngày
	MocLai         = 20 // lãi trên tiền bán
	SoThangLai     = 3
	MocTronTren10  = 8
	MocChoPhut     = 11 // vắng một người mà khách chờ dưới chừng này
	gioGiaoThu     = (nuaGioHenDen - nuaGioHenTu) / 2
)

const (
	MrDat     = "met"
	MrChua    = "not_met"
	MrThieuSo = "unknown"

	KetDu      = "ready"
	KetGanDu   = "almost"
	KetChuaNen = "not_yet"
	KetThieuSo = "incomplete"
	ketGanDuTu = 3
)

type LuatMoRong struct {
	FullDayPercent int64 `json:"full_day_percent"`
	ProfitPercent  int64 `json:"profit_percent"`
	ProfitMonths   int64 `json:"profit_months"`
	SmoothOfTen    int64 `json:"smooth_of_ten"`
	WaitMinutes    int64 `json:"wait_minutes"`
}

type DkKinBan struct {
	Status      string `json:"status"`
	Days        int64  `json:"days"`
	FullDays    int64  `json:"full_days"`
	UnknownDays int64  `json:"unknown_days"`
	TableCount  int64  `json:"table_count"`
}

type LaiMotThang struct {
	Month         string  `json:"month"`
	ProfitPercent *int64  `json:"profit_percent"`
	ProfitStatus  *string `json:"profit_status"`
}

type DkLai struct {
	Status string        `json:"status"`
	Months []LaiMotThang `json:"months"`
	// Loại chi theo tháng đã trừ ở cả ba tháng, và loại còn tháng chưa có số.
	DeductedNames []string `json:"deducted_names"`
	MissingNames  []string `json:"missing_names"`
	// Nguyên liệu, tiền công còn thiếu số ở ít nhất một tháng.
	MissingCodes []string `json:"missing_codes"`
}

type DkTronTru struct {
	Status         string `json:"status"`
	Days           int64  `json:"days"`
	SmoothDays     int64  `json:"smooth_days"`
	IncompleteDays int64  `json:"incomplete_days"`
}

type DkVangNguoi struct {
	Status          string  `json:"status"`
	ShortHandedDays int64   `json:"short_handed_days"`
	PeakWaitMinutes *string `json:"peak_wait_minutes"`
}

type DkKhachCu struct {
	Status          string `json:"status"`
	Percent         *int64 `json:"percent"`
	PreviousPercent *int64 `json:"previous_percent"`
}

type NamDieuKien struct {
	FullTables  DkKinBan    `json:"full_tables"`
	Profit      DkLai       `json:"profit"`
	Smooth      DkTronTru   `json:"smooth"`
	ShortHanded DkVangNguoi `json:"short_handed"`
	Returning   DkKhachCu   `json:"returning"`
}

// HuongGiao: giao cả trong khung đang phải hẹn. Bốn ô tiền và số đơn hoà vốn là null khi thiếu mức giờ hay chưa tính được nguyên liệu; chưa gồm xăng xe.
type HuongGiao struct {
	LateFrom          string  `json:"late_from"`
	LateTo            string  `json:"late_to"`
	Hours             int64   `json:"hours"`
	LateOrders        int64   `json:"late_orders"`
	LateOrdersPerDay  *string `json:"late_orders_per_day"`
	PerOrderVnd       *int64  `json:"per_order_vnd"`
	MarginPerOrderVnd *int64  `json:"margin_per_order_vnd"`
	HourlyRateVnd     *int64  `json:"hourly_rate_vnd"`
	PersonCostVnd     *int64  `json:"person_cost_vnd"`
	BreakEvenOrders   *int64  `json:"break_even_orders"`
}

type HuongBanThem struct {
	PerOrderVnd  *int64  `json:"per_order_vnd"`
	OrdersPerDay *string `json:"orders_per_day"`
	// Cứ mười đơn có một đơn gọi thêm một món thì mỗi ngày thêm chừng này món.
	ExtraDishesPerDay *string `json:"extra_dishes_per_day"`
}

type HuongThemGio struct {
	PeakStart  *string `json:"peak_start"`
	PeakOrders *string `json:"peak_orders"`
	LastStart  string  `json:"last_start"`
	LastOrders *string `json:"last_orders"`
	// true khi nửa giờ cuối chưa bằng nửa lúc đông nhất.
	LateMorningQuiet bool `json:"late_morning_quiet"`
}

// HuongQuanHai: lãi một ngày bán là null khi kỳ còn khoản chưa có số.
type HuongQuanHai struct {
	ProfitPerDayVnd *int64  `json:"profit_per_day_vnd"`
	ProfitStatus    *string `json:"profit_status"`
}

type BonHuong struct {
	Delivery   HuongGiao    `json:"delivery"`
	AddOn      HuongBanThem `json:"add_on"`
	MoreHours  HuongThemGio `json:"more_hours"`
	SecondShop HuongQuanHai `json:"second_shop"`
}

type MoRongKy struct {
	Period DauKy      `json:"period"`
	Rules  LuatMoRong `json:"rules"`
	// Chưa đủ ba tháng trọn thì ba ô dưới là null; ReadyFrom là ngày sẽ đủ, null khi máy chưa có số nào.
	EnoughMonths bool         `json:"enough_months"`
	ReadyFrom    *string      `json:"ready_from"`
	Verdict      *string      `json:"verdict"`
	MetCount     *int64       `json:"met_count"`
	Conditions   *NamDieuKien `json:"conditions"`
	Options      *BonHuong    `json:"options"`
	ReadAt       time.Time    `json:"read_at"`
}

type ngayKinBan struct{ soBan, dongNhat, khongRo int64 }

func (s *Service) DocMoRong(ctx context.Context, nguoi int64, period, date string) (out MoRongKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	// Một tuần chưa đủ để quyết việc này, nên cửa không trả lời cho kỳ tuần.
	if period == "week" {
		return out, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "period"}
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docMoRong(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docMoRong(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out MoRongKy, err error) {
	vh, ngay, err := docVanHanhCacNgay(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	d, repo := vh.Period, newRepository(tx)
	out = MoRongKy{Period: d, ReadAt: moc, Rules: LuatMoRong{MocKinPhanTram, MocLai, SoThangLai, MocTronTren10, MocChoPhut}}
	thang, err := baThangTron(d.To, d.Today)
	if err != nil {
		return out, err
	}
	if out.ReadyFrom, err = ngayDuThang(d.FirstSaleDate); err != nil {
		return out, err
	}
	out.EnoughMonths = d.FirstSaleDate != nil && *d.FirstSaleDate <= thang[0].tu
	if !out.EnoughMonths {
		return out, nil
	}
	lai, err := DocLaiCacNgay(ctx, tx, min(thang[0].tu, d.From), d.To, d.FirstSaleDate)
	if err != nil {
		return out, err
	}
	ban, err := repo.docKinBan(ctx, d.From, d.To)
	if err != nil {
		return out, err
	}
	khach, err := docKhachKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	dk := NamDieuKien{FullTables: xetKinBan(ngay, ban), Smooth: xetTronTru(vh.Current), ShortHanded: xetVangNguoi(ngay), Returning: xetKhachCu(khach.Returning)}
	if dk.Profit, err = xetLaiBaThang(thang, lai); err != nil {
		return out, err
	}
	dat, ket := ketLuan(dk)
	out.Conditions, out.MetCount, out.Verdict = &dk, &dat, &ket
	out.Options, err = docBonHuong(ctx, repo, moc, d, lai)
	return out, err
}

type khoangThang struct{ tu, den string }

// baThangTron là ba tháng trọn gần nhất tính tới cuối kỳ đang xem, cũ trước. Tháng đang chạy chưa phải một tháng.
func baThangTron(den, homNay string) (out [SoThangLai]khoangThang, err error) {
	d, err := time.Parse(time.DateOnly, den)
	if err != nil {
		return out, err
	}
	sau := time.Date(d.Year(), d.Month(), 1, 0, 0, 0, 0, time.UTC)
	if den < homNay && d.AddDate(0, 0, 1).Day() == 1 {
		sau = d.AddDate(0, 0, 1)
	}
	for i := range out {
		tu := sau.AddDate(0, i-SoThangLai, 0)
		out[i] = khoangThang{tu.Format(time.DateOnly), tu.AddDate(0, 1, -1).Format(time.DateOnly)}
	}
	return out, nil
}

// ngayDuThang là ngày đầu tiên máy có đủ ba tháng trọn.
func ngayDuThang(dau *string) (*string, error) {
	if dau == nil {
		return nil, nil
	}
	d, err := time.Parse(time.DateOnly, *dau)
	if err != nil {
		return nil, err
	}
	tron := time.Date(d.Year(), d.Month(), 1, 0, 0, 0, 0, time.UTC)
	if d.Day() > 1 {
		tron = tron.AddDate(0, 1, 0)
	}
	s := tron.AddDate(0, SoThangLai, 0).Format(time.DateOnly)
	return &s, nil
}

// theoCan quyết một điều kiện đếm ngày: chắc là số ngày đã biết là đạt, choBiet là số ngày chưa biết. Chưa biết mà không đổi được kết quả thì vẫn kết luận.
func theoCan(ngay, chac, choBiet, tu, mau int64) string {
	switch {
	case ngay == 0:
		return MrThieuSo
	case chac*mau >= ngay*tu:
		return MrDat
	case (chac+choBiet)*mau < ngay*tu:
		return MrChua
	}
	return MrThieuSo
}

func xetKinBan(ngay []ngayVanHanh, ban map[string]ngayKinBan) DkKinBan {
	out := DkKinBan{Days: int64(len(ngay))}
	for _, x := range ngay {
		b := ban[x.ngay]
		out.TableCount = max(out.TableCount, b.soBan)
		switch {
		case b.soBan > 0 && b.dongNhat >= b.soBan:
			out.FullDays++
		case b.soBan == 0 || b.dongNhat+b.khongRo >= b.soBan:
			out.UnknownDays++
		}
	}
	out.Status = theoCan(out.Days, out.FullDays, out.UnknownDays, MocKinPhanTram, 100)
	return out
}

func xetTronTru(so SoVanHanh) DkTronTru {
	return DkTronTru{Status: theoCan(so.Days, so.SmoothDays, so.IncompleteDays, MocTronTren10, 10), Days: so.Days, SmoothDays: so.SmoothDays, IncompleteDays: so.IncompleteDays}
}

func xetVangNguoi(ngay []ngayVanHanh) DkVangNguoi {
	thieu := []ngayVanHanh{}
	for _, x := range ngay {
		if x.xet(DkNguoi) == vuong {
			thieu = append(thieu, x)
		}
	}
	so := gomVanHanh(thieu)
	out := DkVangNguoi{Status: MrThieuSo, ShortHandedDays: so.Days, PeakWaitMinutes: so.PeakWaitMinutes}
	if so.PeakWaitMinutes != nil {
		// So trên số một chữ số lẻ đang bày, để câu và kết luận không nói ngược nhau.
		out.Status = datHayChua(phanMuoi(*so.PeakWaitMinutes) < MocChoPhut*10)
	}
	return out
}

func xetKhachCu(k KhachQuayLai) DkKhachCu {
	out := DkKhachCu{Status: MrThieuSo, Percent: k.ReturningPercent, PreviousPercent: k.PreviousReturningPercent}
	if out.Percent != nil && out.PreviousPercent != nil {
		out.Status = datHayChua(*out.Percent > *out.PreviousPercent)
	}
	return out
}

// xetLaiBaThang: một tháng đã chốt mà dưới mốc là chưa đạt; còn tháng thiếu số hay tạm tính thì chưa kết luận đạt.
func xetLaiBaThang(thang [SoThangLai]khoangThang, ngay []DayProfit) (DkLai, error) {
	out := DkLai{Status: MrDat, Months: []LaiMotThang{}, DeductedNames: []string{}, MissingNames: []string{}, MissingCodes: []string{}}
	duoi, thieu := false, false
	co, vang := map[string]int{}, map[string]bool{}
	for _, t := range thang {
		lai, err := GopLai(trongKhoang(ngay, t.tu, t.den))
		if err != nil {
			return out, err
		}
		x := LaiMotThang{Month: t.tu}
		if lai != nil {
			x.ProfitPercent, x.ProfitStatus = lai.ProfitPercent, &lai.Status
			for _, ma := range khoanTrong(lai) {
				if !slices.Contains(out.MissingCodes, ma) {
					out.MissingCodes = append(out.MissingCodes, ma)
				}
			}
			for _, k := range lai.Items {
				if k.Code != KhoanThang || k.Name == nil {
					continue
				}
				if k.AmountVnd != nil {
					co[*k.Name]++
				}
				if k.Status != DaChot {
					vang[*k.Name] = true
				}
			}
		}
		out.Months = append(out.Months, x)
		switch {
		case x.ProfitPercent == nil || lai.Status != DaChot || len(khoanTrong(lai)) > 0:
			thieu = true
		case *x.ProfitPercent < MocLai:
			duoi = true
		}
	}
	for ten, n := range co {
		if n == SoThangLai && !vang[ten] {
			out.DeductedNames = append(out.DeductedNames, ten)
		} else {
			vang[ten] = true
		}
	}
	for ten := range vang {
		out.MissingNames = append(out.MissingNames, ten)
	}
	// Không khoản tháng nào, hay có khoản mà hụt một tháng: mốc lãi đặt cho số đã trừ tiền nhà và công chủ quán, nên chưa kết luận được là đạt.
	thieu = thieu || len(vang) > 0 || len(co) == 0
	slices.Sort(out.DeductedNames)
	slices.Sort(out.MissingNames)
	switch {
	case duoi:
		out.Status = MrChua
	case thieu:
		out.Status = MrThieuSo
	}
	return out, nil
}

// khoanTrong nêu nguyên liệu, tiền công còn thiếu số. Cả kỳ bằng 0 đồng là chưa ai ghi, không phải không tốn: không trừ gì thì lãi nào cũng qua mốc.
func khoanTrong(lai *LaiKy) []string {
	out := []string{}
	for _, k := range lai.Items {
		if (k.Code == KhoanNguyenLieu || k.Code == KhoanCong) && (k.AmountVnd == nil || *k.AmountVnd == 0 || k.Status != DaChot) {
			out = append(out, k.Code)
		}
	}
	return out
}

func coTien(lai *LaiKy, ma string) bool {
	for _, k := range lai.Items {
		if k.Code == ma {
			return k.AmountVnd != nil && *k.AmountVnd > 0 && k.Status != ConThieu
		}
	}
	return false
}

func trongKhoang(ngay []DayProfit, tu, den string) []DayProfit {
	out := []DayProfit{}
	for _, d := range ngay {
		if d.SaleDate >= tu && d.SaleDate <= den {
			out = append(out, d)
		}
	}
	return out
}

func datHayChua(dung bool) string {
	if dung {
		return MrDat
	}
	return MrChua
}

// ketLuan chỉ nói điều đã chắc: điều còn thiếu số có thể đổi câu trả lời thì câu trả lời là chưa đủ số.
func ketLuan(k NamDieuKien) (int64, string) {
	var dat, chua int64
	for _, s := range []string{k.FullTables.Status, k.Profit.Status, k.Smooth.Status, k.ShortHanded.Status, k.Returning.Status} {
		switch s {
		case MrDat:
			dat++
		case MrChua:
			chua++
		}
	}
	switch {
	case dat == 5:
		return dat, KetDu
	case chua > 5-ketGanDuTu:
		return dat, KetChuaNen
	case dat >= ketGanDuTu && chua > 0:
		return dat, KetGanDu
	}
	return dat, KetThieuSo
}

// docBonHuong chỉ tính trên những ngày đã bán xong của kỳ: nửa buổi hôm nay kéo mọi số mỗi ngày xuống.
func docBonHuong(ctx context.Context, repo repository, moc time.Time, d DauKy, ngayLai []DayProfit) (*BonHuong, error) {
	muc, err := repo.docMucGioCao(ctx, d.To)
	if err != nil {
		return nil, err
	}
	tu, den, err := khoangNhip(d, nhipngay.HetGioBan(moc))
	if err != nil {
		return nil, err
	}
	var so SoKyDai
	nhip, hen := []ngayNhip{}, int64(0)
	if tu <= den {
		if nhip, err = repo.docNgayNhip(ctx, tu, den); err != nil {
			return nil, err
		}
		if so, err = repo.docSoKyDai(ctx, tu, den, int64(len(nhip))); err != nil {
			return nil, err
		}
		dong, e := repo.docKhachNhom(ctx, tu, den)
		if e != nil {
			return nil, e
		}
		hen = donGiaoPhaiHen(dong)
	}
	lai, err := GopLai(trongKhoang(ngayLai, tu, den))
	if err != nil {
		return nil, err
	}
	n := int64(len(nhip))
	out := BonHuong{Delivery: tinhHuongGiao(hen, n, so, lai, muc), MoreHours: tinhThemGio(nhip),
		AddOn: HuongBanThem{PerOrderVnd: so.RevenuePerOrderVnd, OrdersPerDay: motLe(so.OrderCount, n), ExtraDishesPerDay: motLe(so.OrderCount, n*10)}}
	if lai != nil {
		out.SecondShop.ProfitStatus = &lai.Status
		if lai.Status != ConThieu && coTien(lai, KhoanNguyenLieu) && coTien(lai, KhoanCong) {
			out.SecondShop.ProfitPerDayVnd = ChiaTron(lai.ProfitVnd, n)
		}
	}
	return &out, nil
}

func tinhHuongGiao(hen, ngayBan int64, so SoKyDai, lai *LaiKy, muc int64) HuongGiao {
	out := HuongGiao{LateFrom: gioNua(nuaGioHenTu), LateTo: gioNua(nuaGioHenDen), Hours: gioGiaoThu, LateOrders: hen, LateOrdersPerDay: motLe(hen, ngayBan)}
	for _, k := range so.ByChannel {
		if k.GroupCode == loaiGiao {
			out.PerOrderVnd = ChiaTron(k.TotalVnd, k.OrderCount)
		}
	}
	if muc > 0 {
		cong := muc * gioGiaoThu
		out.HourlyRateVnd, out.PersonCostVnd = &muc, &cong
	}
	if lai == nil || lai.RevenueVnd <= 0 || out.PerOrderVnd == nil || !coTien(lai, KhoanNguyenLieu) {
		return out
	}
	for _, k := range lai.Items {
		if k.Code == KhoanNguyenLieu {
			out.MarginPerOrderVnd = ChiaTron(*out.PerOrderVnd*(lai.RevenueVnd-*k.AmountVnd), lai.RevenueVnd)
		}
	}
	if m := out.MarginPerOrderVnd; m != nil && *m > 0 && out.PersonCostVnd != nil {
		don := (*out.PersonCostVnd + *m - 1) / *m
		out.BreakEvenOrders = &don
	}
	return out
}

func tinhThemGio(ds []ngayNhip) HuongThemGio {
	o := nhipngay.CacO()
	out := HuongThemGio{LastStart: o[len(o)-1]}
	var gio [soOGio]int64
	for _, d := range ds {
		for i, n := range d.gio {
			gio[i] += n
		}
	}
	dinh := 0
	for i, n := range gio {
		if n > gio[dinh] {
			dinh = i
		}
	}
	out.LastOrders = motLe(gio[soOGio-1], int64(len(ds)))
	if gio[dinh] > 0 {
		out.PeakStart, out.PeakOrders = &o[dinh], motLe(gio[dinh], int64(len(ds)))
		out.LateMorningQuiet = gio[soOGio-1]*2 < gio[dinh]
	}
	return out
}
