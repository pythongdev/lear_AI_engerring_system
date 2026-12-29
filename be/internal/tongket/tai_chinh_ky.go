package tongket

import (
	"context"
	"math/big"
	"time"

	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// TKY-23 — khối Tài chính (ADR-187 điểm 1, 2). Chỉ đọc. Mọi con số lấy từ khoản của lãi kỳ; ở đây không có công thức lãi thứ hai.

const (
	// NgayMotThang là số ngày bán dùng khi quy một con số ra một tháng.
	NgayMotThang = 30
	// NgayUocLuong là số ngày gần nhất dùng để ước phần còn lại của kỳ, theo cùng thứ.
	NgayUocLuong = 28
	// PhanNgayCoChi: nguyên liệu và tiền công mỗi thứ phải có số ở ít nhất chừng này phần trăm ngày bán mới nói mức hoà vốn (TKY-17, ADR-186 điểm 6).
	PhanNgayCoChi = 50
)

// Vì sao có hay không có mức hoà vốn.
const (
	HvBiet      = "known"
	HvDuoiTienN = "below_supplies"
	HvThieu     = "not_enough"
)

type LuatTaiChinh struct {
	MonthDays      int64 `json:"month_days"`
	ForecastDays   int64 `json:"forecast_days"`
	MinWeekdayDays int64 `json:"min_weekday_days"`
	MinCostPercent int64 `json:"min_cost_days_percent"`
}

// NgayKem là ngày bán ít nhất của khoảng, so với mức hoà vốn.
type NgayKem struct {
	SaleDate         string `json:"sale_date"`
	RevenueVnd       int64  `json:"revenue_vnd"`
	BreakEvenPercent int64  `json:"break_even_percent"`
}

// HoaVonKy: bán PerDayVnd một ngày thì lãi bằng 0, khi nguyên liệu đi theo tiền bán còn mọi khoản khác đứng yên.
type HoaVonKy struct {
	From           string  `json:"from"`
	To             string  `json:"to"`
	SaleDays       int64   `json:"sale_days"`
	PerDayVnd      int64   `json:"per_day_vnd"`
	OrdersPerDay   int64   `json:"orders_per_day"`
	SoldPerDayVnd  int64   `json:"sold_per_day_vnd"`
	FixedPerDayVnd int64   `json:"fixed_per_day_vnd"`
	KeptPercent    int64   `json:"kept_percent"`
	ReachedBy      *string `json:"reached_by"`
	LowestDay      NgayKem `json:"lowest_day"`
	Status         string  `json:"status"`
}

type KhoanNang struct {
	AmountVnd       *int64 `json:"amount_vnd"`
	RevenuePercent  *int64 `json:"revenue_percent"`
	PreviousPercent *int64 `json:"previous_percent"`
	Status          string `json:"status"`
}

type NangThang struct {
	Month          string `json:"month"`
	RevenuePercent *int64 `json:"revenue_percent"`
}

type HaiKhoanNang struct {
	Supplies           KhoanNang   `json:"supplies"`
	Wages              KhoanNang   `json:"wages"`
	BothPercent        *int64      `json:"both_percent"`
	OnePercentMonthVnd *int64      `json:"one_percent_month_vnd"`
	Monthly            []NangThang `json:"monthly"`
	HeaviestMonth      *string     `json:"heaviest_month"`
}

type NhipLai struct {
	From            string `json:"from"`
	To              string `json:"to"`
	SaleDays        int64  `json:"sale_days"`
	RevenueVnd      int64  `json:"revenue_vnd"`
	ProfitVnd       int64  `json:"profit_vnd"`
	ProfitPercent   *int64 `json:"profit_percent"`
	ProfitPerDayVnd int64  `json:"profit_per_day_vnd"`
	Status          string `json:"status"`
}

// LaiTheoNhip: tuần thì từng ngày, tháng thì từng tuần, năm thì từng tháng. Chỉ có đoạn nào đã bán.
type LaiTheoNhip struct {
	Unit      string    `json:"unit"`
	Items     []NhipLai `json:"items"`
	BestFrom  *string   `json:"best_from"`
	WorstFrom *string   `json:"worst_from"`
	LossDays  int64     `json:"loss_days"`
}

type BuocTien struct {
	Code      string `json:"code"`
	AmountVnd int64  `json:"amount_vnd"`
}

const (
	UocDuoc     = "estimated"
	UocChuaDu   = "not_enough"
	UocHetKy    = "finished"
	DaVuotTruoc = "passed"
	DungNhip    = "on_pace"
	CaoHonNhip  = "above_pace"
)

type SoVoiKyTruoc struct {
	RevenueVnd int64  `json:"revenue_vnd"`
	SaleDays   int64  `json:"sale_days"`
	Status     string `json:"status"`
	// Mỗi ngày còn lại phải bán bấy nhiêu mới bằng cả kỳ trước; null khi đã vượt.
	NeededPerDayVnd *int64 `json:"needed_per_day_vnd"`
}

type UocHetKyNay struct {
	Status          string        `json:"status"`
	SoldTo          string        `json:"sold_to"`
	SoldVnd         int64         `json:"sold_vnd"`
	SoldDays        int64         `json:"sold_days"`
	RemainingDays   int64         `json:"remaining_days"`
	PerDayVnd       *int64        `json:"per_day_vnd"`
	RemainingVnd    *int64        `json:"remaining_vnd"`
	RevenueVnd      *int64        `json:"revenue_vnd"`
	ProfitVnd       *int64        `json:"profit_vnd"`
	ProfitStatus    *string       `json:"profit_status"`
	WholePreviously *SoVoiKyTruoc `json:"whole_previous"`
}

// HeSoThu là tổng của SaleDays ngày bán, để màn thử đổi một thứ mà không phải tính lại lãi. WorkerDayVnd là tiền công trung bình của một ô công.
type HeSoThu struct {
	SaleDays        int64  `json:"sale_days"`
	RevenueVnd      int64  `json:"revenue_vnd"`
	SuppliesVnd     int64  `json:"supplies_vnd"`
	FixedVnd        int64  `json:"fixed_vnd"`
	Portions        int64  `json:"portions"`
	WorkerDayVnd    *int64 `json:"worker_day_vnd"`
	MonthlyBillsVnd *int64 `json:"monthly_bills_vnd"`
	Status          string `json:"status"`
}

type TaiChinhKy struct {
	Period       DauKy         `json:"period"`
	Rules        LuatTaiChinh  `json:"rules"`
	Profit       *LaiKy        `json:"profit"`
	BreakEven    *HoaVonKy     `json:"break_even"`
	BreakEvenWhy string        `json:"break_even_status"`
	Costs        *HaiKhoanNang `json:"costs"`
	Pace         LaiTheoNhip   `json:"pace"`
	Cash         *LaiThanhTien `json:"cash"`
	HasOwnerWage bool          `json:"has_owner_wage"`
	Forecast     UocHetKyNay   `json:"forecast"`
	WhatIf       *HeSoThu      `json:"what_if"`
	Angle        string        `json:"angle"`
	AngleBasis   NenGoc        `json:"angle_basis"`
	ReadAt       time.Time     `json:"read_at"`
}

func (s *Service) DocTaiChinh(ctx context.Context, nguoi int64, period, date string) (out TaiChinhKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docTaiChinh(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docTaiChinh(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out TaiChinhKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	d, repo := ky.Dau, newRepository(tx)
	out = TaiChinhKy{Period: d, ReadAt: moc, Rules: LuatTaiChinh{NgayMotThang, NgayUocLuong, NgayThuToiThieu, PhanNgayCoChi}, BreakEvenWhy: HvThieu}
	// Hôm nay chưa hết giờ bán thì đứng ngoài mọi phép chia theo ngày bán, cùng luật với khối Thời tiết, thứ và giờ.
	xong, err := ngayXong(d, moc)
	if err != nil {
		return out, err
	}
	lai, err := DocLaiCacNgay(ctx, tx, d.From, d.To, d.FirstSaleDate)
	if err != nil {
		return out, err
	}
	if out.Profit, err = GopLai(lai); err != nil {
		return out, err
	}
	ban := map[string]int64{}
	for _, x := range ky.Nay {
		ban[x.SaleDate] = x.OrderCount
	}
	laiXong := trongKhoang(lai, d.From, xong)
	gopXong, err := GopLai(laiXong)
	if err != nil {
		return out, err
	}
	out.Angle, out.AngleBasis = gocTaiChinh(gopXong), NenGoc{To: xong}
	if gopXong != nil {
		out.AngleBasis.Percent, out.AngleBasis.MissingCosts = gopXong.ProfitPercent, gopXong.Status == ConThieu
	}
	if out.Pace, err = laiTheoNhip(period, laiXong, ban); err != nil {
		return out, err
	}
	var laiTruoc []DayProfit
	if d.PreviousComparable {
		if laiTruoc, err = DocLaiCacNgay(ctx, tx, d.PreviousFrom, d.PreviousTo, d.FirstSaleDate); err != nil {
			return out, err
		}
	}
	if out.Costs, err = haiKhoanNang(period, out.Profit, lai, laiTruoc, d.SaleDays); err != nil {
		return out, err
	}
	if err = docHoaVon(ctx, repo, &out, laiXong, ban); err != nil {
		return out, err
	}
	congChu, err := repo.q.DocLoaiCongChu(ctx)
	if err != nil {
		return out, err
	}
	out.HasOwnerWage = len(congChu) > 0
	if out.Profit != nil {
		if out.Cash, err = repo.docLaiThanhTien(ctx, out.Profit, congChu); err != nil {
			return out, err
		}
	}
	out.Forecast, err = uocHetKy(ctx, tx, d, xong, laiXong, ban)
	return out, err
}

func congNgay(ngay string, n int) (string, error) {
	d, err := time.Parse(time.DateOnly, ngay)
	return d.AddDate(0, 0, n).Format(time.DateOnly), err
}

// nhanChia là a×b÷m làm tròn nửa ra xa 0; m > 0. Tiền cả năm nhân tiền cả năm vượt int64 nên phải qua số lớn.
func nhanChia(a, b, m int64) int64 {
	tu := new(big.Int).Mul(big.NewInt(a), big.NewInt(b))
	tu.Mul(tu, big.NewInt(2))
	nua := big.NewInt(m)
	if tu.Sign() < 0 {
		nua.Neg(nua)
	}
	return tu.Quo(tu.Add(tu, nua), new(big.Int).Mul(big.NewInt(m), big.NewInt(2))).Int64()
}

func tienKhoan(lai *LaiKy, ma string) (tien int64, x KhoanKy, co bool) {
	for _, k := range lai.Items {
		if k.Code == ma {
			if !co {
				x, co = k, true
			}
			if k.AmountVnd != nil {
				tien += *k.AmountVnd
			}
		}
	}
	return tien, x, co
}

// soSuat chỉ đếm món là một suất; món lẻ gọi thêm không phải một suất ăn.
func soSuat(ds []MonKy) (n int64) {
	for _, m := range ds {
		if m.IsPortion {
			n += m.Quantity
		}
	}
	return n
}

// hoaVon trả tiền bán mỗi ngày để lãi bằng 0; false khi chưa có ngày bán nào hay tiền bán không đủ tiền nguyên liệu.
func hoaVon(ban, nguyenLieu, coDinh, ngayBan int64) (int64, bool) {
	if ngayBan <= 0 || ban <= 0 || ban <= nguyenLieu {
		return 0, false
	}
	return nhanChia(coDinh, ban, (ban-nguyenLieu)*ngayBan), true
}

// duKhoanChi: mỗi khoản nặng phải có tiền ở đủ phần ngày bán. Khoản mới ghi vài ngày mà chia cho cả kỳ thì ra mức hoà vốn thấp giả. Ngày bán mà khoản ấy 0 đồng
// cũng là chưa có số: không ai bán bánh mà không tốn nguyên liệu hay công người nào.
func duKhoanChi(lai []DayProfit, ban map[string]int64) bool {
	var ngay int64
	co := map[string]int64{KhoanNguyenLieu: 0, KhoanCong: 0}
	for _, x := range lai {
		if ban[x.SaleDate] == 0 {
			continue
		}
		ngay++
		for _, l := range x.Lines {
			if _, can := co[l.Code]; can && l.AmountVnd != nil && *l.AmountVnd > 0 {
				co[l.Code]++
			}
		}
	}
	for _, n := range co {
		if n*100 < ngay*PhanNgayCoChi {
			return false
		}
	}
	return ngay > 0
}

func docHoaVon(ctx context.Context, repo repository, out *TaiChinhKy, lai []DayProfit, ban map[string]int64) error {
	gop, err := GopLai(lai)
	if err != nil || gop == nil {
		return err
	}
	var soDon, ngayBan int64
	kem := NgayKem{}
	for _, x := range lai {
		if ban[x.SaleDate] == 0 {
			continue
		}
		if ngayBan == 0 || x.RevenueVnd < kem.RevenueVnd {
			kem.SaleDate, kem.RevenueVnd = x.SaleDate, x.RevenueVnd
		}
		soDon += ban[x.SaleDate]
		ngayBan++
	}
	nl, khoanNl, _ := tienKhoan(gop, KhoanNguyenLieu)
	coDinh := gop.ExpenseTotalVnd - nl
	muc, duoc := hoaVon(gop.RevenueVnd, nl, coDinh, ngayBan)
	if khoanNl.AmountVnd != nil && nl > 0 && ngayBan > 0 && !duoc {
		out.BreakEvenWhy = HvDuoiTienN
		return nil
	}
	if !duoc || soDon == 0 || !duKhoanChi(lai, ban) {
		return nil
	}
	out.BreakEvenWhy = HvBiet
	tienBan := gop.RevenueVnd
	kem.BreakEvenPercent = phanTramGan(kem.RevenueVnd, max(muc, 1))
	// Số đơn làm tròn lên: thiếu nửa đơn vẫn là chưa đủ.
	don := new(big.Int).Mul(big.NewInt(muc), big.NewInt(soDon))
	don.Add(don, big.NewInt(tienBan-1))
	out.BreakEven = &HoaVonKy{From: gop.From, To: gop.To, SaleDays: ngayBan, PerDayVnd: muc, SoldPerDayVnd: *ChiaTron(tienBan, ngayBan),
		FixedPerDayVnd: *ChiaTron(coDinh, ngayBan), KeptPercent: 100 - phanTramGan(nl, tienBan), LowestDay: kem, Status: gop.Status,
		OrdersPerDay: don.Quo(don, big.NewInt(tienBan)).Int64()}
	gio, err := repo.docGioKy(ctx, gop.From, gop.To)
	if err != nil {
		return err
	}
	out.BreakEven.ReachedBy = gioDuHoaVon(gio, out.BreakEven.SoldPerDayVnd, muc)
	so, err := repo.docKhoang(ctx, gop.From, gop.To)
	if err != nil {
		return err
	}
	ts := &HeSoThu{SaleDays: ngayBan, RevenueVnd: gop.RevenueVnd, SuppliesVnd: nl, FixedVnd: coDinh, Status: gop.Status, Portions: soSuat(so.BestSellers.Items)}
	if cong, _, _ := tienKhoan(gop, KhoanCong); cong > 0 {
		ts.WorkerDayVnd = ChiaTron(cong, so.WorkDays)
	}
	if thang, _, co := tienKhoan(gop, KhoanThang); co {
		// Khoản tháng trừ cho cả ngày nghỉ, nên quy về một tháng theo số ngày lịch.
		mot := nhanChia(thang, NgayMotThang, int64(len(lai)))
		ts.MonthlyBillsVnd = &mot
	}
	out.WhatIf = ts
	return nil
}

// gioDuHoaVon: tiền bán một ngày rải theo số đơn của từng ô giờ; ô nào cộng dồn tới mức hoà vốn thì trả giờ hết ô ấy, không tới thì nil.
func gioDuHoaVon(gio []oGioKy, banMotNgay, muc int64) *string {
	var o [soOGio]int64
	var tong int64
	for _, g := range gio {
		o[g.o] += g.so
		tong += g.so
	}
	if tong == 0 {
		return nil
	}
	var don int64
	for i, n := range o {
		don += n
		if n > 0 && nhanChia(banMotNgay, don, tong) >= muc {
			het := time.Date(2000, 1, 1, 6, 30*(i+1), 0, 0, time.UTC).Format("15:04")
			return &het
		}
	}
	return nil
}

func haiKhoanNang(period string, nay *LaiKy, ngay, ngayTruoc []DayProfit, ngayBan int64) (*HaiKhoanNang, error) {
	if nay == nil {
		return nil, nil
	}
	truoc, err := GopLai(ngayTruoc)
	if err != nil {
		return nil, err
	}
	mot := func(ma string) KhoanNang {
		_, x, _ := tienKhoan(nay, ma)
		k := KhoanNang{AmountVnd: x.AmountVnd, RevenuePercent: x.RevenuePercent, Status: x.Status}
		if truoc != nil {
			_, y, _ := tienKhoan(truoc, ma)
			k.PreviousPercent = y.RevenuePercent
		}
		return k
	}
	out := &HaiKhoanNang{Supplies: mot(KhoanNguyenLieu), Wages: mot(KhoanCong), BothPercent: haiPhanTram(nay), Monthly: []NangThang{}}
	if ngayBan > 0 {
		out.OnePercentMonthVnd = ChiaTron(nay.RevenueVnd*NgayMotThang, ngayBan*100)
	}
	if period != "year" {
		return out, nil
	}
	var nang int64 = -1
	for _, nhom := range chiaDoan(ngay, func(s string) string { return s[:7] }) {
		lai, err := GopLai(nhom)
		if err != nil {
			return nil, err
		}
		t := NangThang{Month: lai.From[:7], RevenuePercent: haiPhanTram(lai)}
		out.Monthly = append(out.Monthly, t)
		if t.RevenuePercent != nil && *t.RevenuePercent > nang {
			thang := t.Month
			nang, out.HeaviestMonth = *t.RevenuePercent, &thang
		}
	}
	return out, nil
}

// haiPhanTram cộng phần trăm của nguyên liệu và tiền công; nil khi một trong hai chưa biết.
func haiPhanTram(lai *LaiKy) *int64 {
	_, a, _ := tienKhoan(lai, KhoanNguyenLieu)
	_, b, _ := tienKhoan(lai, KhoanCong)
	if a.RevenuePercent == nil || b.RevenuePercent == nil {
		return nil
	}
	tong := *a.RevenuePercent + *b.RevenuePercent
	return &tong
}

// chiaDoan cắt các ngày liền nhau thành đoạn cùng khoá, giữ thứ tự.
func chiaDoan(ngay []DayProfit, khoa func(string) string) (out [][]DayProfit) {
	dau := 0
	for i := range ngay {
		if i+1 == len(ngay) || khoa(ngay[i+1].SaleDate) != khoa(ngay[dau].SaleDate) {
			out = append(out, ngay[dau:i+1])
			dau = i + 1
		}
	}
	return out
}

func laiTheoNhip(period string, ngay []DayProfit, ban map[string]int64) (out LaiTheoNhip, err error) {
	out = LaiTheoNhip{Unit: "day", Items: []NhipLai{}}
	khoa := func(s string) string { return s }
	switch period {
	case "month":
		out.Unit, khoa = "week", tuanCua
	case "year":
		out.Unit, khoa = "month", func(s string) string { return s[:7] }
	}
	for _, x := range ngay {
		if ban[x.SaleDate] > 0 && x.ProfitVnd < 0 {
			out.LossDays++
		}
	}
	var cao, thap int
	for _, nhom := range chiaDoan(ngay, khoa) {
		lai, e := GopLai(nhom)
		if e != nil {
			return out, e
		}
		var n int64
		for _, x := range nhom {
			if ban[x.SaleDate] > 0 {
				n++
			}
		}
		if n == 0 {
			continue
		}
		out.Items = append(out.Items, NhipLai{lai.From, lai.To, n, lai.RevenueVnd, lai.ProfitVnd, lai.ProfitPercent, *ChiaTron(lai.ProfitVnd, n), lai.Status})
		i := len(out.Items) - 1
		if out.Items[i].ProfitPerDayVnd > out.Items[cao].ProfitPerDayVnd {
			cao = i
		}
		if out.Items[i].ProfitPerDayVnd < out.Items[thap].ProfitPerDayVnd {
			thap = i
		}
	}
	// Một đoạn thì không có gì để so; bằng nhau hết cũng vậy.
	if len(out.Items) > 1 && cao != thap {
		out.BestFrom, out.WorstFrom = &out.Items[cao].From, &out.Items[thap].From
	}
	return out, nil
}

// tuanCua là thứ Hai của tuần chứa ngày ấy; ngày đọc từ database nên luôn đúng hình.
func tuanCua(ngay string) string {
	d, _ := time.Parse(time.DateOnly, ngay)
	return d.AddDate(0, 0, -((int(d.Weekday()) + 6) % 7)).Format(time.DateOnly)
}

// uocHetKy ước phần còn lại theo trung bình cùng thứ của 28 ngày gần nhất. Thứ nào chưa đủ ngày thì không ước cả kỳ: đoán một thứ là đoán cả tổng.
func uocHetKy(ctx context.Context, tx pgx.Tx, d DauKy, xong string, laiXong []DayProfit, ban map[string]int64) (UocHetKyNay, error) {
	out := UocHetKyNay{Status: UocHetKy, SoldTo: xong}
	var laiBan int64
	trangThai := DaChot
	for _, x := range laiXong {
		out.SoldVnd += x.RevenueVnd
		laiBan += x.ProfitVnd
		trangThai = kemHon(trangThai, x.Status)
		if ban[x.SaleDate] > 0 {
			out.SoldDays++
		}
	}
	if xong >= d.End {
		return out, nil
	}
	out.Status = UocChuaDu
	tu, err := congNgay(xong, 1-NgayUocLuong)
	if err != nil {
		return out, err
	}
	nen, err := newRepository(tx).docTungNgay(ctx, tu, xong)
	if err != nil {
		return out, err
	}
	laiNen, err := DocLaiCacNgay(ctx, tx, tu, xong, d.FirstSaleDate)
	if err != nil {
		return out, err
	}
	du, tt := gomTheoThu(nen, laiNen)
	var themBan, themLai int64
	thieu := false
	for s := xong; s < d.End; {
		if s, err = congNgay(s, 1); err != nil {
			return out, err
		}
		t := du[thuCua(s)]
		if t.n == 0 {
			thieu = true
			continue
		}
		themBan += *ChiaTron(t.ban, t.n)
		themLai += *ChiaTron(t.lai, t.n)
		if !t.nghi {
			out.RemainingDays++
		}
	}
	if thieu {
		return out, nil
	}
	// Chỉ còn ngày quán nghỉ thì không còn gì để bán thêm.
	if out.RemainingDays == 0 {
		out.Status = UocHetKy
		return out, nil
	}
	out.Status = UocDuoc
	tong, laiTong, tt := out.SoldVnd+themBan, laiBan+themLai, kemHon(trangThai, tt)
	out.PerDayVnd, out.RemainingVnd, out.RevenueVnd, out.ProfitVnd, out.ProfitStatus = ChiaTron(themBan, out.RemainingDays), &themBan, &tong, &laiTong, &tt
	out.WholePreviously, err = soVoiKyTruoc(ctx, tx, d, out)
	return out, err
}

type mocThu struct {
	n, ban, lai int64
	nghi        bool
}

func thuCua(ngay string) time.Weekday {
	d, _ := time.Parse(time.DateOnly, ngay)
	return d.Weekday()
}

// gomTheoThu cộng các ngày bán của từng thứ. Thứ nào cả bốn tuần không bán lần nào là ngày quán nghỉ: tiền bán 0 mà tiền nhà vẫn trừ.
func gomTheoThu(nen []NgayKy, lai []DayProfit) (map[time.Weekday]mocThu, string) {
	don := map[string]int64{}
	for _, x := range nen {
		don[x.SaleDate] = x.OrderCount
	}
	var coBan, nghi [7]mocThu
	tt := DaChot
	for _, x := range lai {
		w := thuCua(x.SaleDate)
		t := &nghi[w]
		if don[x.SaleDate] > 0 {
			t = &coBan[w]
		}
		t.n++
		t.ban += x.RevenueVnd
		t.lai += x.ProfitVnd
		tt = kemHon(tt, x.Status)
	}
	out := map[time.Weekday]mocThu{}
	for w := range coBan {
		switch {
		case coBan[w].n >= NgayThuToiThieu:
			out[time.Weekday(w)] = coBan[w]
		case coBan[w].n == 0 && nghi[w].n == NgayUocLuong/7:
			nghi[w].nghi = true
			out[time.Weekday(w)] = nghi[w]
		}
	}
	return out, tt
}

// soVoiKyTruoc so với trọn kỳ trước; nil khi máy chưa có số từ ngày đầu của nó.
func soVoiKyTruoc(ctx context.Context, tx pgx.Tx, d DauKy, u UocHetKyNay) (*SoVoiKyTruoc, error) {
	if d.FirstSaleDate == nil || *d.FirstSaleDate > d.PreviousFrom {
		return nil, nil
	}
	cuoi, err := congNgay(d.From, -1)
	if err != nil {
		return nil, err
	}
	ngay, err := newRepository(tx).docTungNgay(ctx, d.PreviousFrom, cuoi)
	if err != nil {
		return nil, err
	}
	out := &SoVoiKyTruoc{SaleDays: soNgayBan(ngay), Status: DaVuotTruoc}
	for _, x := range ngay {
		out.RevenueVnd += x.TotalVnd
	}
	if con := out.RevenueVnd - u.SoldVnd; con > 0 {
		out.NeededPerDayVnd = ChiaTron(con, u.RemainingDays)
		out.Status = DungNhip
		if *out.NeededPerDayVnd > *u.PerDayVnd {
			out.Status = CaoHonNhip
		}
	}
	return out, nil
}
