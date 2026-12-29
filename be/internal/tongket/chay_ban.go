package tongket

import (
	"cmp"
	"slices"
	"time"
)

// TKY-21 — bốn phần còn lại của khối vận hành: chậm ở khâu nào, bàn và lượt khách, giao hàng, mất điện hay mất mạng. Cùng những ngày bán đã xong của TKY-11.

const (
	KhauMangRa = "served"  // từ lúc trạm cuối xong tới lúc món cuối đem ra
	KhauChuaRo = "unclear" // không tách được: hai trạm xong cùng một lần bấm, hay có món không có mẻ
	MocGanKin  = 90        // từ chừng này phần trăm sức chứa giờ đông là gần hết chỗ
	tranLanMat = 20
)

// Thứ tự bày cố định: theo đường món đi trong bếp.
var cacKhau = []string{"quay", "trang_banh", "gap_banh", "canh", "don_ban", KhauMangRa, KhauChuaRo}

type tramXong struct {
	ma   string
	giay int64 // từ lúc duyệt; -1 là không biết
}

type PhutKhau struct {
	Code string `json:"code"`
	// Trung bình mỗi đơn. Cộng mọi khâu của một cột lại đúng bằng phút chờ của cột ấy.
	Minutes        string  `json:"minutes"`
	WeekdayMinutes *string `json:"weekday_minutes"`
	WeekendMinutes *string `json:"weekend_minutes"`
}

type KhauKy struct {
	Orders         int64      `json:"orders"`
	WeekdayOrders  int64      `json:"weekday_orders"`
	WeekendOrders  int64      `json:"weekend_orders"`
	WaitMinutes    *string    `json:"wait_minutes"`
	WeekdayMinutes *string    `json:"weekday_minutes"`
	WeekendMinutes *string    `json:"weekend_minutes"`
	SlowestCode    *string    `json:"slowest_code"`
	Items          []PhutKhau `json:"items"`
}

// chiaKhau chia lần đợi của một đơn cho các khâu: khâu nào xong sau cùng ở mỗi chặng thì giữ chặng ấy. Các phần cộng lại đúng bằng giayDoi.
func (d donDoi) chiaKhau() map[string]int64 {
	out := map[string]int64{}
	tram := slices.Clone(d.tram)
	slices.SortFunc(tram, func(a, b tramXong) int { return cmp.Compare(a.giay, b.giay) })
	if len(tram) == 0 || tram[0].giay < 0 {
		out[KhauChuaRo] = d.giayDoi
		return out
	}
	var truoc int64
	for i := 0; i < len(tram); {
		j := i + 1
		for j < len(tram) && tram[j].giay == tram[i].giay {
			j++
		}
		// Kẹp vào lần đợi: làm tròn giây không được đẻ ra phần âm.
		den, ma := min(tram[i].giay, d.giayDoi), tram[i].ma
		if j-i > 1 {
			ma = KhauChuaRo
		}
		out[ma] += den - truoc
		truoc, i = den, j
	}
	out[KhauMangRa] += d.giayDoi - truoc
	return out
}

func laCuoiTuan(ngay string) bool {
	d, err := time.Parse(time.DateOnly, ngay)
	return err == nil && (d.Weekday() == time.Saturday || d.Weekday() == time.Sunday)
}

type congKhau struct {
	don, giay int64
	khau      map[string]int64
}

// phut chia từng khâu theo mốc cộng dồn, nên các phần đã làm tròn vẫn cộng đúng bằng trung bình đã làm tròn.
func (c congKhau) phut() (tong *string, khau map[string]*string) {
	khau = map[string]*string{}
	var don, truoc int64
	for _, ma := range cacKhau {
		don += c.khau[ma]
		n := ChiaTron(don*10, c.don*giayMotPhut)
		if n == nil {
			return nil, khau
		}
		khau[ma] = motLe(*n-truoc, 10)
		truoc = *n
	}
	return motLe(c.giay, c.don*giayMotPhut), khau
}

func gomKhau(ds []ngayVanHanh) KhauKy {
	ca, thuong, cuoi := congKhau{khau: map[string]int64{}}, congKhau{khau: map[string]int64{}}, congKhau{khau: map[string]int64{}}
	for _, x := range ds {
		nhom := &thuong
		if laCuoiTuan(x.ngay) {
			nhom = &cuoi
		}
		for _, d := range x.don {
			if !d.trongGioDong() || d.thieuVet {
				continue
			}
			phan := d.chiaKhau()
			for _, c := range []*congKhau{&ca, nhom} {
				c.don++
				c.giay += d.giayDoi
				for ma, giay := range phan {
					c.khau[ma] += giay
				}
			}
		}
	}
	out := KhauKy{Orders: ca.don, WeekdayOrders: thuong.don, WeekendOrders: cuoi.don, Items: []PhutKhau{}}
	var pCa, pThuong, pCuoi map[string]*string
	out.WaitMinutes, pCa = ca.phut()
	out.WeekdayMinutes, pThuong = thuong.phut()
	out.WeekendMinutes, pCuoi = cuoi.phut()
	var lauNhat int64
	for _, ma := range cacKhau {
		if ca.khau[ma] == 0 {
			continue
		}
		out.Items = append(out.Items, PhutKhau{Code: ma, Minutes: *pCa[ma], WeekdayMinutes: pThuong[ma], WeekendMinutes: pCuoi[ma]})
		if ca.khau[ma] > lauNhat {
			lauNhat, out.SlowestCode = ca.khau[ma], &ma
		}
	}
	return out
}

type soBanNgay struct{ soBan, luot, luotRo, giayNgoi, luotDong, giayKin, dongNhat int64 }

type LuotBanKy struct {
	// Số bàn của ngày gần nhất có khách ngồi; null khi không ngày nào.
	Tables        *int64  `json:"tables"`
	Turns         int64   `json:"turns"`
	TurnsPerTable *string `json:"turns_per_table"`
	// Lượt nhập bù từ sổ giấy, không có giờ ngồi.
	UnclearTurns int64  `json:"unclear_turns"`
	SitMinutes   *int64 `json:"sit_minutes"`
	// Ngày có khách ngồi, và trong đó ngày nào mọi lượt đều biết giờ. Sức chứa giờ đông chỉ tính trên những ngày sau: ngày ghi sổ giấy không phải ngày vắng.
	SeatedDays int64 `json:"seated_days"`
	PeakDays   int64 `json:"peak_days"`
	// Ba số của giờ đông, trung bình mỗi ngày: đã đón, và ước lượng đón được nhiều nhất nếu bàn nào trống cũng có khách vào ngay.
	PeakTurns    *string `json:"peak_turns"`
	PeakCapacity *string `json:"peak_capacity"`
	PeakPercent  *int64  `json:"peak_percent"`
	NearFull     bool    `json:"near_full"`
	FullDays     int64   `json:"full_days"`
	// Ngày mà lượt không biết giờ đủ nhiều để có thể đã kín bàn: chưa nói được kín hay không.
	FullUnknownDays int64 `json:"full_unknown_days"`
	// Trung bình mỗi ngày kín, cộng mọi lúc kín trong ngày; null khi không ngày nào kín.
	FullMinutes *int64 `json:"full_minutes"`
}

// kinBan nói một ngày đã có lúc kín hết bàn chưa: vuong là kín, dat là chưa lúc nào kín, chuaGhi là chưa biết. Khối Có nên mở rộng chưa dùng cùng phép này.
func kinBan(soBan, dongNhat, khongRo int64) giaTri {
	switch {
	case soBan > 0 && dongNhat >= soBan:
		return vuong
	case soBan == 0 || dongNhat+khongRo >= soBan:
		return chuaGhi
	}
	return dat
}

func gomBan(ds []ngayVanHanh, theo map[string]soBanNgay) LuotBanKy {
	var out LuotBanKy
	var c, do soBanNgay
	for _, x := range ds {
		b, co := theo[x.ngay]
		if !co {
			continue
		}
		out.SeatedDays++
		out.Tables = &b.soBan
		c.soBan, c.luot, c.luotRo, c.giayNgoi = c.soBan+b.soBan, c.luot+b.luot, c.luotRo+b.luotRo, c.giayNgoi+b.giayNgoi
		switch kinBan(b.soBan, b.dongNhat, b.luot-b.luotRo) {
		case vuong:
			out.FullDays++
			c.giayKin += b.giayKin
		case chuaGhi:
			out.FullUnknownDays++
		}
		if b.luot == b.luotRo {
			out.PeakDays++
			do.soBan, do.luotRo, do.giayNgoi, do.luotDong = do.soBan+b.soBan, do.luotRo+b.luotRo, do.giayNgoi+b.giayNgoi, do.luotDong+b.luotDong
		}
	}
	out.Turns, out.UnclearTurns = c.luot, c.luot-c.luotRo
	out.TurnsPerTable = motLe(c.luot, c.soBan)
	out.SitMinutes = ChiaTron(c.giayNgoi, c.luotRo*giayMotPhut)
	out.FullMinutes = ChiaTron(c.giayKin, out.FullDays*giayMotPhut)
	if do.giayNgoi > 0 {
		// Sức chứa cả kỳ = số bàn × độ dài giờ đông ÷ phút ngồi trung bình.
		tu := do.soBan * (gioDongDen - gioDongTu) * do.luotRo
		out.PeakTurns, out.PeakCapacity = motLe(do.luotDong, out.PeakDays), motLe(tu, do.giayNgoi*out.PeakDays)
		out.PeakPercent = ChiaTron(do.luotDong*do.giayNgoi*100, tu)
		out.NearFull = out.PeakPercent != nil && *out.PeakPercent >= MocGanKin
	}
	return out
}

type ngayGiao struct{ don, coHen, muon, henSau int64 }

type GiaoKy struct {
	Orders       int64   `json:"orders"`
	PerDay       *string `json:"per_day"`
	TimedOrders  int64   `json:"timed_orders"`
	LateOrders   int64   `json:"late_orders"`
	OnTime       *int64  `json:"on_time_percent"`
	AfterPeakSet int64   `json:"after_peak_orders"`
}

func gomGiao(ds []ngayVanHanh, theo map[string]ngayGiao) GiaoKy {
	var out GiaoKy
	for _, x := range ds {
		g := theo[x.ngay]
		out.Orders, out.TimedOrders, out.LateOrders, out.AfterPeakSet = out.Orders+g.don, out.TimedOrders+g.coHen, out.LateOrders+g.muon, out.AfterPeakSet+g.henSau
	}
	out.PerDay = motLe(out.Orders, int64(len(ds)))
	// Chỉ đủ 100 khi không đơn nào muộn: làm tròn lên thì một đơn muộn biến mất.
	if out.TimedOrders > 0 {
		p := (out.TimedOrders - out.LateOrders) * 100 / out.TimedOrders
		out.OnTime = &p
	}
	return out
}

type lanMat struct {
	ngay, tu string
	giay     int64
}

type LanMat struct {
	Date string `json:"date"`
	From string `json:"from"`
	// null khi chưa khép.
	Minutes *int64 `json:"minutes"`
}

type MatMayKy struct {
	Count   int64    `json:"count"`
	Minutes int64    `json:"minutes"`
	Items   []LanMat `json:"items"`
}

// gomMat tính cả hôm nay: mất điện thì cần thấy ngay, không đợi ngày xong. Chưa tròn một phút tính là một phút, như phút dừng nhận đơn.
func gomMat(ds []lanMat) MatMayKy {
	out := MatMayKy{Count: int64(len(ds)), Items: []LanMat{}}
	var giay int64
	for _, x := range ds {
		giay += max(x.giay, 0)
		if len(out.Items) == tranLanMat {
			continue
		}
		l := LanMat{Date: x.ngay, From: x.tu}
		if x.giay >= 0 {
			p := (x.giay + giayMotPhut - 1) / giayMotPhut
			l.Minutes = &p
		}
		out.Items = append(out.Items, l)
	}
	out.Minutes = (giay + giayMotPhut - 1) / giayMotPhut
	return out
}
