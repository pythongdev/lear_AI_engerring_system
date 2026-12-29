package tongket

import (
	"context"
	"slices"
	"time"

	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/tongquan"
	"github.com/jackc/pgx/v5"
)

// TKY-11 — khối Quán chạy có trơn tru không (ADR-186 điểm 5, shop-facts §8.6 điểm 23). Chỉ đọc, không mang tên người.

// Bảy điều kiện của một ngày trơn tru, theo thứ tự lời chủ quán.
const (
	DkNguoi = "workers"
	DkDoi   = "waiting"
	DkHuy   = "cancellations"
	DkHoan  = "refunds"
	DkSai   = "wrong_makes"
	DkDung  = "intake_pauses"
	DkKet   = "cash"
)

// Sáu nếp giữ quán chạy đều.
const (
	NepToiThieu  = "minimum_set"
	NepNguoi     = "enough_workers"
	NepNguyen    = "supplies_used"
	NepCong      = "wages"
	NepThoiTiet  = "weather"
	NepKet       = "cash"
	BanDoiNhieu  = 3 // quá chừng này bàn đợi lâu thì ngày ấy vướng
	gioDongTu    = 7 * 3600
	gioDongDen   = 9 * 3600 // 09:00, không gồm
	soNgayVuong  = 4        // số ngày gần nhất nêu ở mỗi điều kiện
	giayMotPhut  = 60
	giayDoiNhieu = int64(tongquan.ChoMonToiThieu / time.Second)
)

var cacDk = []string{DkNguoi, DkDoi, DkHuy, DkHoan, DkSai, DkDung, DkKet}
var cacNep = []string{NepToiThieu, NepNguoi, NepNguyen, NepCong, NepThoiTiet, NepKet}

// chuaCoManGhi là những việc hiện chưa màn nào cho bấm (P4-08, P4-11 sẽ dựng): sổ trống thì không biết là không xảy ra hay không ghi được. Dựng xong màn
// nào thì gỡ mã ấy khỏi đây trong cùng task; từ đó sổ trống nghĩa là không có.
var chuaCoManGhi = map[string]bool{DkHuy: true, DkHoan: true, DkDung: true, DkKet: true}

type giaTri int

const (
	chuaGhi giaTri = iota
	dat
	vuong
)

type DieuKienKy struct {
	Code           string `json:"code"`
	OkDays         int64  `json:"ok_days"`
	SnagDays       int64  `json:"snag_days"`
	UnrecordedDays int64  `json:"unrecorded_days"`
	// Bốn ngày vướng gần nhất, mới nhất trước.
	SnagDates []string `json:"snag_dates"`
	// false: chưa màn nào ghi được việc này, nên sổ trống là chưa ghi.
	Recordable bool `json:"recordable"`
}

type NepKy struct {
	Code     string `json:"code"`
	KeptDays int64  `json:"kept_days"`
}

// SoVanHanh là số của một kỳ. Ba con đếm huỷ, hoàn, dừng là null khi cả kỳ trống mà chưa màn nào ghi được.
type SoVanHanh struct {
	// Ngày bán đã xong; hôm nay không tính.
	Days           int64 `json:"days"`
	SmoothDays     int64 `json:"smooth_days"`
	SnagDays       int64 `json:"snag_days"`
	IncompleteDays int64 `json:"incomplete_days"`
	// Phút chờ trung bình của các đơn tại bàn được duyệt trong giờ đông và biết lúc ra món; null khi không đơn nào.
	PeakWaitMinutes *string `json:"peak_wait_minutes"`
	PeakWaitOrders  int64   `json:"peak_wait_orders"`
	// Đơn tại bàn trong giờ đông không biết đợi bao lâu, đứng ngoài trung bình.
	PeakUntracedOrders int64  `json:"peak_untraced_orders"`
	LongWaitTables     int64  `json:"long_wait_tables"`
	ShortHandedDays    int64  `json:"short_handed_days"`
	PauseMinutes       *int64 `json:"pause_minutes"`
	CancelledOrders    *int64 `json:"cancelled_orders"`
	Refunds            *int64 `json:"refunds"`
	WrongMakes         int64  `json:"wrong_makes"`
}

type LuatVanHanh struct {
	WaitMinutes    int64  `json:"wait_minutes"`
	MaxWaitTables  int64  `json:"max_wait_tables"`
	PeakFrom       string `json:"peak_from"`
	PeakTo         string `json:"peak_to"`
	ConditionCount int64  `json:"condition_count"`
	NearFull       int64  `json:"near_full_percent"`
}

type VanHanhKy struct {
	Period     DauKy        `json:"period"`
	Rules      LuatVanHanh  `json:"rules"`
	Current    SoVanHanh    `json:"current"`
	Previous   *SoVanHanh   `json:"previous"`
	Conditions []DieuKienKy `json:"conditions"`
	Habits     []NepKy      `json:"habits"`
	Stages     KhauKy       `json:"stages"`
	Tables     LuotBanKy    `json:"tables"`
	Deliveries GiaoKy       `json:"deliveries"`
	Outages    MatMayKy     `json:"outages"`
	Angle      string       `json:"angle"`
	ReadAt     time.Time    `json:"read_at"`
}

// ngayVanHanh là một ngày bán đã xong với đủ thứ sổ có về nó. canNguoi và khaiNguoi bằng 0 là chưa ghi.
type ngayVanHanh struct {
	ngay                       string
	canNguoi, khaiNguoi        int32
	datTruoc                   bool
	huy, hoan, sai, giayDung   int64
	daDem, daDoiSoat           bool
	ghiNguyenLieu, duCong, tro bool
	don                        []donDoi
}

type donDoi struct {
	phien, giayDuyet, giayDoi int64
	thieuVet                  bool
	tram                      []tramXong
}

func (d donDoi) trongGioDong() bool { return d.giayDuyet >= gioDongTu && d.giayDuyet < gioDongDen }

func (s *Service) DocVanHanhKy(ctx context.Context, nguoi int64, period, date string) (out VanHanhKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docVanHanhKy(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docVanHanhKy(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out VanHanhKy, err error) {
	out, ds, err := docVanHanhCacNgay(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	ban, giao, mat, err := newRepository(tx).docChayBan(ctx, out.Period.From, out.Period.To)
	out.Stages, out.Tables, out.Deliveries, out.Outages = gomKhau(ds), gomBan(ds, ban), gomGiao(ds, giao), gomMat(mat)
	return out, err
}

// docVanHanhCacNgay trả thêm từng ngày bán đã xong của kỳ này, để cửa khác xét mà khỏi đọc lại.
func docVanHanhCacNgay(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out VanHanhKy, dsNay []ngayVanHanh, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, nil, err
	}
	d := ky.Dau
	out = VanHanhKy{Period: d, ReadAt: moc, Rules: LuatVanHanh{WaitMinutes: giayDoiNhieu / giayMotPhut, MaxWaitTables: BanDoiNhieu, PeakFrom: gioNua(gioDongTu / 1800), PeakTo: gioNua(gioDongDen / 1800), ConditionCount: int64(len(cacDk)), NearFull: MocGanKin}}
	// Hôm nay chưa xong nên đứng ngoài; kỳ trước bỏ ngày cuối cho hai kỳ cùng số ngày.
	nay, truoc := ky.Nay, ky.Truoc
	if d.To == d.Today {
		nay, truoc = nay[:len(nay)-1], truoc[:max(0, min(len(truoc), len(nay)-1))]
	}
	tu := d.From
	if d.PreviousComparable {
		tu = d.PreviousFrom
	}
	so, err := newRepository(tx).docVanHanhNgay(ctx, tu, d.To)
	if err != nil {
		return out, nil, err
	}
	dsNay = chonNgayBan(nay, so)
	out.Current = gomVanHanh(dsNay)
	out.Angle = gocVanHanh(out.Current)
	out.Conditions, out.Habits = gomDieuKien(dsNay), gomNep(dsNay)
	if d.PreviousComparable {
		cu := gomVanHanh(chonNgayBan(truoc, so))
		out.Previous = &cu
	}
	return out, dsNay, nil
}

// chonNgayBan bỏ ngày nghỉ: ngày không bán thì không trơn tru cũng không vướng.
func chonNgayBan(ngay []NgayKy, so map[string]ngayVanHanh) []ngayVanHanh {
	out := []ngayVanHanh{}
	for _, x := range ngay {
		if x.OrderCount > 0 {
			v := so[x.SaleDate]
			v.ngay, v.tro = x.SaleDate, x.WeatherCodes != nil
			out = append(out, v)
		}
	}
	return out
}

// banDoi đếm bàn có lần đợi từ mốc trở lên, và bàn chưa biết: thiếu vết mà phần biết được chưa tới mốc.
func (x ngayVanHanh) banDoi() (lau, chuaBiet int64) {
	type ban struct {
		lau, thieu bool
	}
	cac := map[int64]ban{}
	for _, d := range x.don {
		b := cac[d.phien]
		b.lau = b.lau || d.giayDoi >= giayDoiNhieu
		b.thieu = b.thieu || d.thieuVet
		cac[d.phien] = b
	}
	for _, b := range cac {
		switch {
		case b.lau:
			lau++
		case b.thieu:
			chuaBiet++
		}
	}
	return lau, chuaBiet
}

// xet trả giá trị của một điều kiện trong ngày. Bảng đầy đủ kèm lý do: work/backlog_done/backlog-tong-ket-ky.md, TKY-11.
func (x ngayVanHanh) xet(ma string) giaTri {
	dem := func(n int64) giaTri {
		switch {
		case n > 0:
			return vuong
		case chuaCoManGhi[ma]:
			return chuaGhi
		}
		return dat
	}
	switch ma {
	case DkNguoi:
		if x.canNguoi == 0 || x.khaiNguoi == 0 {
			return chuaGhi
		}
		return datNeu(x.khaiNguoi >= x.canNguoi)
	case DkDoi:
		lau, chuaBiet := x.banDoi()
		if lau <= BanDoiNhieu && lau+chuaBiet > BanDoiNhieu {
			return chuaGhi
		}
		return datNeu(lau <= BanDoiNhieu)
	case DkHuy:
		return dem(x.huy)
	case DkHoan:
		return dem(x.hoan)
	case DkSai:
		return dem(x.sai)
	case DkDung:
		return dem(x.giayDung)
	case DkKet:
		if !x.daDem && !x.daDoiSoat {
			return chuaGhi
		}
		return datNeu(x.daDoiSoat)
	}
	return chuaGhi
}

func datNeu(dung bool) giaTri {
	if dung {
		return dat
	}
	return vuong
}

// xetNgay: còn một điều chưa ghi thì cả ngày là chưa đủ số, dù điều khác đã vướng (ADR-186 điểm 5).
func (x ngayVanHanh) xetNgay() giaTri {
	kq := dat
	for _, ma := range cacDk {
		switch x.xet(ma) {
		case chuaGhi:
			return chuaGhi
		case vuong:
			kq = vuong
		}
	}
	return kq
}

func (x ngayVanHanh) giuNep(ma string) bool {
	switch ma {
	case NepToiThieu:
		return x.datTruoc
	case NepNguoi:
		return x.xet(DkNguoi) == dat
	case NepNguyen:
		return x.ghiNguyenLieu
	case NepCong:
		return x.duCong
	case NepThoiTiet:
		return x.tro
	case NepKet:
		return x.daDoiSoat
	}
	return false
}

func gomVanHanh(ds []ngayVanHanh) SoVanHanh {
	out := SoVanHanh{Days: int64(len(ds))}
	var doi, dung, huy, hoan int64
	for _, x := range ds {
		switch x.xetNgay() {
		case dat:
			out.SmoothDays++
		case vuong:
			out.SnagDays++
		default:
			out.IncompleteDays++
		}
		lau, _ := x.banDoi()
		out.LongWaitTables += lau
		if x.xet(DkNguoi) == vuong {
			out.ShortHandedDays++
		}
		for _, d := range x.don {
			switch {
			case !d.trongGioDong():
			case d.thieuVet:
				out.PeakUntracedOrders++
			default:
				out.PeakWaitOrders++
				doi += d.giayDoi
			}
		}
		dung, huy, hoan, out.WrongMakes = dung+x.giayDung, huy+x.huy, hoan+x.hoan, out.WrongMakes+x.sai
	}
	out.PeakWaitMinutes = motLe(doi, out.PeakWaitOrders*giayMotPhut)
	out.PauseMinutes, out.CancelledOrders, out.Refunds = demHoacNil(DkDung, (dung+giayMotPhut-1)/giayMotPhut), demHoacNil(DkHuy, huy), demHoacNil(DkHoan, hoan)
	return out
}

func demHoacNil(ma string, n int64) *int64 {
	if n == 0 && chuaCoManGhi[ma] {
		return nil
	}
	return &n
}

func gomDieuKien(ds []ngayVanHanh) []DieuKienKy {
	out := make([]DieuKienKy, 0, len(cacDk))
	for _, ma := range cacDk {
		k := DieuKienKy{Code: ma, SnagDates: []string{}, Recordable: !chuaCoManGhi[ma]}
		for _, x := range slices.Backward(ds) {
			switch x.xet(ma) {
			case dat:
				k.OkDays++
			case vuong:
				k.SnagDays++
				if len(k.SnagDates) < soNgayVuong {
					k.SnagDates = append(k.SnagDates, x.ngay)
				}
			default:
				k.UnrecordedDays++
			}
		}
		out = append(out, k)
	}
	return out
}

func gomNep(ds []ngayVanHanh) []NepKy {
	out := make([]NepKy, 0, len(cacNep))
	for _, ma := range cacNep {
		n := NepKy{Code: ma}
		for _, x := range ds {
			if x.giuNep(ma) {
				n.KeptDays++
			}
		}
		out = append(out, n)
	}
	return out
}
