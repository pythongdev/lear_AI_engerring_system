package tongket

import (
	"context"
	"math/big"
	"slices"
	"time"

	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhanvien"
	"banhcuon/be/internal/nhipngay"
	"banhcuon/be/internal/tiencong"
	"github.com/jackc/pgx/v5"
)

// TKY-22 — khối Con người (ADR-187 điểm 8). Chỉ đọc, chỉ con số của cả quán hay của một trạm: không tên, không mã người, không so người với người.

const (
	DenMuonTu       = 5 * time.Minute // đến sau giờ hẹn từ chừng này là đến muộn
	NgayThuToiThieu = 3               // một thứ cần chừng này ngày mới đem so
	MocNangThu      = 12              // thứ nặng nhất hơn thứ nhẹ nhất từ chừng này phần trăm thì nêu
	NgayXetNghi     = 7               // kỳ đủ chừng này ngày bán mới xét ai không nghỉ ngày nào
)

const (
	ThuLech  = "uneven"
	ThuDeu   = "even"
	ThuThieu = "not_enough"
)

type LuatConNguoi struct {
	LateMinutes       int64 `json:"late_minutes"`
	MinWeekdayDays    int64 `json:"min_weekday_days"`
	UnevenPercent     int64 `json:"uneven_percent"`
	MinDaysForNoBreak int64 `json:"min_days_for_no_break"`
}

// CongKy là khoản tiền công trong lãi của kỳ, chép nguyên từ GopLai.
type CongKy struct {
	AmountVnd      *int64 `json:"amount_vnd"`
	RevenuePercent *int64 `json:"revenue_percent"`
	Status         string `json:"status"`
}

// SoNguoiKy: giờ công không gồm chủ quán. Tiền bán mỗi giờ công chỉ lấy những ngày bán đã xong mà mọi ô công tính được giờ, để ô thiếu giờ không làm số cao giả.
type SoNguoiKy struct {
	Wages             *CongKy `json:"wages"`
	Cells             int64   `json:"cells"`
	WorkMinutes       int64   `json:"work_minutes"`
	UncountedCells    int64   `json:"uncounted_cells"`
	ProvisionalCells  int64   `json:"provisional_cells"`
	OvertimeMinutes   int64   `json:"overtime_minutes"`
	TimedCells        int64   `json:"timed_cells"`
	LateCells         int64   `json:"late_cells"`
	RevenuePerHourVnd *int64  `json:"revenue_per_hour_vnd"`
	HourDays          int64   `json:"hour_days"`
	UncountedDays     int64   `json:"uncounted_days"`

	ban, phut int64
}

type ThuGioCong struct {
	Weekday           int    `json:"weekday"`
	Days              int64  `json:"days"`
	RevenuePerHourVnd *int64 `json:"revenue_per_hour_vnd"`
}

// NhipGioCong so các thứ trong khoảng Sample; ba ô cuối null khi không có gì để nêu.
type NhipGioCong struct {
	From         string       `json:"from"`
	To           string       `json:"to"`
	Status       string       `json:"status"`
	Weekdays     []ThuGioCong `json:"weekdays"`
	HeavyWeekday *int         `json:"heavy_weekday"`
	LightWeekday *int         `json:"light_weekday"`
	GapPercent   *int64       `json:"gap_percent"`
}

type NghiKy struct {
	Notices    int64 `json:"notices"`
	NoticeDays int64 `json:"notice_days"`
	// Số người có mặt ở mọi ngày bán đã xong của kỳ; null khi kỳ chưa đủ ngày để xét hay có ngày bán không ô công nào.
	NoBreakPeople *int64 `json:"no_break_people"`
}

type TramNguoi struct {
	StationCode string `json:"station_code"`
	People      int64  `json:"people"`
}

// TramKy là sổ ai làm được trạm nào ở lúc đọc, không theo kỳ. Recorded false là chưa tick ai: khi ấy số 0 không có nghĩa là không ai làm được.
type TramKy struct {
	Recorded     bool        `json:"recorded"`
	Items        []TramNguoi `json:"items"`
	ThinStations int64       `json:"thin_stations"`
}

type ViecKy struct {
	Assigned    int64  `json:"assigned"`
	Done        int64  `json:"done"`
	DonePercent *int64 `json:"done_percent"`
}

type DanhGiaKy struct {
	Good      int64 `json:"good"`
	Ok        int64 `json:"ok"`
	NeedsWork int64 `json:"needs_work"`
}

type ConNguoiKy struct {
	Period                DauKy        `json:"period"`
	Rules                 LuatConNguoi `json:"rules"`
	Current               SoNguoiKy    `json:"current"`
	Previous              *SoNguoiKy   `json:"previous"`
	RevenuePerHourPercent *int64       `json:"revenue_per_hour_percent"`
	Rhythm                NhipGioCong  `json:"rhythm"`
	Leave                 NghiKy       `json:"leave"`
	Stations              TramKy       `json:"stations"`
	Tasks                 ViecKy       `json:"tasks"`
	Reviews               DanhGiaKy    `json:"reviews"`
	Staffing              DuNguoiKy    `json:"staffing"`
	Angle                 string       `json:"angle"`
	ReadAt                time.Time    `json:"read_at"`
}

func (s *Service) DocConNguoi(ctx context.Context, nguoi int64, period, date string) (out ConNguoiKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docConNguoi(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docConNguoi(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out ConNguoiKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	d, repo := ky.Dau, newRepository(tx)
	out = ConNguoiKy{Period: d, ReadAt: moc, Rules: LuatConNguoi{int64(DenMuonTu / time.Minute), NgayThuToiThieu, MocNangThu, NgayXetNghi}}
	// Khoảng của nhịp thứ cũng là chỗ dừng của mọi phép chia theo ngày bán: hôm nay chưa hết giờ bán thì đứng ngoài.
	nenTu, nenDen, err := khoangNhip(d, nhipngay.HetGioBan(moc))
	if err != nil {
		return out, err
	}
	gio, err := tiencong.GioCongKhoang(ctx, tx, min(d.From, nenTu), d.To, DenMuonTu)
	if err != nil {
		return out, err
	}
	theo := map[string]tiencong.GioNgay{}
	for _, g := range gio {
		theo[g.WorkDate] = g
	}
	if out.Current, err = soNguoi(ctx, tx, d.From, d.To, nenDen, d.FirstSaleDate, ky.Nay, theo); err != nil {
		return out, err
	}
	if d.PreviousComparable {
		cu, e := docSoNguoiTruoc(ctx, tx, d, ky.Truoc)
		if e != nil {
			return out, e
		}
		out.Previous = &cu
		out.RevenuePerHourPercent = PhanTramDoi(out.Current.ban, out.Current.phut, cu.ban, cu.phut)
	}
	nen := ky.Nay
	if nenTu < d.From {
		if nen, err = repo.docTungNgay(ctx, nenTu, d.To); err != nil {
			return out, err
		}
	}
	out.Rhythm = nhipGioCong(nen, theo, nenDen)
	out.Rhythm.From, out.Rhythm.To = nenTu, nenDen
	if out.Leave, out.Tasks, out.Reviews, err = repo.docNguoiPhu(ctx, d.From, d.To); err != nil {
		return out, err
	}
	out.Leave.NoBreakPeople = khongNghi(ky.Nay, theo, nenDen)
	so, err := repo.docVanHanhNgay(ctx, d.From, d.To)
	if err != nil {
		return out, err
	}
	// Cùng tập ngày với điều kiện đủ người của khối Quán chạy có trơn tru không: hôm nay chưa xong nên đứng ngoài.
	xong := ky.Nay
	if d.To == d.Today {
		xong = xong[:len(xong)-1]
	}
	out.Staffing = duNguoi(chonNgayBan(xong, so))
	out.Angle = gocConNguoi(out.Staffing)
	out.Stations, err = repo.docTramNguoi(ctx)
	return out, err
}

func docSoNguoiTruoc(ctx context.Context, tx pgx.Tx, d DauKy, ngay []NgayKy) (SoNguoiKy, error) {
	gio, err := tiencong.GioCongKhoang(ctx, tx, d.PreviousFrom, d.PreviousTo, DenMuonTu)
	if err != nil {
		return SoNguoiKy{}, err
	}
	theo := map[string]tiencong.GioNgay{}
	for _, g := range gio {
		theo[g.WorkDate] = g
	}
	return soNguoi(ctx, tx, d.PreviousFrom, d.PreviousTo, d.PreviousTo, d.FirstSaleDate, ngay, theo)
}

func soNguoi(ctx context.Context, tx pgx.Tx, tu, den, xong string, dauCoSo *string, ngay []NgayKy, theo map[string]tiencong.GioNgay) (SoNguoiKy, error) {
	// Lãi bỏ những ngày trước ngày đầu tiên có số, nên giờ công cũng bỏ: hai số phải nói cùng một khoảng.
	ngay = slices.DeleteFunc(slices.Clone(ngay), func(x NgayKy) bool { return dauCoSo == nil || x.SaleDate < *dauCoSo })
	out := gomGioCong(ngay, theo, xong)
	lai, err := DocLaiCacNgay(ctx, tx, tu, den, dauCoSo)
	if err != nil {
		return out, err
	}
	gop, err := GopLai(lai)
	if err != nil || gop == nil {
		return out, err
	}
	for _, k := range gop.Items {
		if k.Code == KhoanCong {
			out.Wages = &CongKy{k.AmountVnd, k.RevenuePercent, k.Status}
		}
	}
	return out, nil
}

// tinhDuocGio: ngày bán đã xong, có người làm và mọi ô công đều tính được giờ.
func tinhDuocGio(x NgayKy, g tiencong.GioNgay, xong string) bool {
	return x.OrderCount > 0 && x.SaleDate <= xong && g.Minutes > 0 && g.Uncounted == 0
}

func gomGioCong(ngay []NgayKy, theo map[string]tiencong.GioNgay, xong string) SoNguoiKy {
	out := SoNguoiKy{}
	for _, x := range ngay {
		g := theo[x.SaleDate]
		out.Cells += g.Cells
		out.WorkMinutes += g.Minutes
		out.UncountedCells += g.Uncounted
		out.ProvisionalCells += g.Provisional
		out.OvertimeMinutes += g.Overtime
		out.TimedCells += g.Timed
		out.LateCells += g.Late
		switch {
		case tinhDuocGio(x, g, xong):
			out.HourDays++
			out.ban += x.TotalVnd
			out.phut += g.Minutes
		case x.OrderCount > 0 && x.SaleDate <= xong:
			out.UncountedDays++
		}
	}
	out.RevenuePerHourVnd = banMoiGio(out.ban, out.phut)
	return out
}

func banMoiGio(ban, phut int64) *int64 {
	if phut <= 0 {
		return nil
	}
	return lamTronXa(new(big.Rat).SetFrac(new(big.Int).Mul(big.NewInt(ban), big.NewInt(60)), big.NewInt(phut)))
}

func nhipGioCong(ngay []NgayKy, theo map[string]tiencong.GioNgay, xong string) NhipGioCong {
	out := NhipGioCong{Status: ThuThieu, Weekdays: []ThuGioCong{}}
	var so, ban, phut [7]int64
	for _, x := range ngay {
		g := theo[x.SaleDate]
		d, err := time.Parse(time.DateOnly, x.SaleDate)
		if err != nil || !tinhDuocGio(x, g, xong) {
			continue
		}
		w := (int(d.Weekday()) + 6) % 7
		so[w]++
		ban[w] += x.TotalVnd
		phut[w] += g.Minutes
	}
	var cao, thap *big.Rat
	soThu := 0
	for w := range 7 {
		out.Weekdays = append(out.Weekdays, ThuGioCong{w + 1, so[w], banMoiGio(ban[w], phut[w])})
		if so[w] < NgayThuToiThieu {
			continue
		}
		soThu++
		thu, x := w+1, big.NewRat(ban[w], phut[w])
		if cao == nil || x.Cmp(cao) > 0 {
			cao, out.HeavyWeekday = x, &thu
		}
		if thap == nil || x.Cmp(thap) < 0 {
			thap, out.LightWeekday = x, &thu
		}
	}
	if soThu >= 2 && thap.Sign() > 0 {
		out.Status = ThuDeu
		if moc := new(big.Rat).Mul(thap, big.NewRat(100+MocNangThu, 100)); cao.Cmp(moc) >= 0 {
			out.Status, out.GapPercent = ThuLech, phanTramDoi(cao, thap)
		}
	}
	if out.Status != ThuLech {
		out.HeavyWeekday, out.LightWeekday = nil, nil
	}
	return out
}

// khongNghi đếm người có ô công ở mọi ngày bán đã xong. Có ngày bán không ô công nào thì sổ hụt, không kết luận.
func khongNghi(ngay []NgayKy, theo map[string]tiencong.GioNgay, xong string) *int64 {
	dem, soNgay := map[int64]int64{}, int64(0)
	for _, x := range ngay {
		if x.OrderCount == 0 || x.SaleDate > xong {
			continue
		}
		soNgay++
		g := theo[x.SaleDate]
		if g.Cells == 0 {
			return nil
		}
		for _, id := range g.Nguoi {
			dem[id]++
		}
	}
	if soNgay < NgayXetNghi {
		return nil
	}
	var n int64
	for _, co := range dem {
		if co == soNgay {
			n++
		}
	}
	return &n
}

func tramKy(dem map[string]int64) TramKy {
	out := TramKy{Recorded: len(dem) > 0, Items: make([]TramNguoi, 0, len(nhanvien.CacTram))}
	for _, ma := range nhanvien.CacTram {
		out.Items = append(out.Items, TramNguoi{ma, dem[ma]})
		if out.Recorded && dem[ma] < 2 {
			out.ThinStations++
		}
	}
	return out
}
