package tongket

import (
	"cmp"
	"context"
	"slices"
	"time"

	"banhcuon/be/internal/dinhdanh"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhipngay"
	"banhcuon/be/internal/tongquan"
	"github.com/jackc/pgx/v5"
)

// TKY-08 — khối Khách và nhu cầu (ADR-186 điểm 8). Chỉ con số ra khỏi gói này: số máy và mã khách sống trong lúc gộp người rồi thôi.

// Sáu nhóm khách, đặt tên theo việc họ làm.
const (
	NhomAnNhanh   = "weekday_quick"
	NhomBanKhac   = "table_other"
	NhomGiao      = "delivery"
	NhomGheLay    = "pickup"
	NhomBanDong   = "weekend_big_table"
	NhomDatNhieu  = "big_preorder"
	loaiPhienBan  = "table_session"
	loaiGiao      = "delivery"
	loaiGoiTruoc  = "phone_preorder"
	SuatAnNhanh   = 2 // ăn nhanh: nhiều nhất chừng này suất
	SuatDong      = 3 // bàn đông, đặt nhiều: từ chừng này suất
	nuaGioAnNhanh = 13
	nuaGioHetAn   = 16 // 08:00, không gồm
	nuaGioHenTu   = 14
	nuaGioHenDen  = 18 // 09:00, không gồm: đơn giao đặt 07:00–09:00 phải hẹn sau 09:00
	nuaGioMoQuan  = 12
	// BanToiThieuSao là số bàn mỗi bên phải có mới đem sao ra so.
	BanToiThieuSao = 3
)

type LuatNhom struct {
	QuickFrom        string `json:"quick_from"`
	QuickTo          string `json:"quick_to"`
	QuickMaxPortions int64  `json:"quick_max_portions"`
	BigMinPortions   int64  `json:"big_min_portions"`
}

type NhomKhach struct {
	Code string `json:"code"`
	// Đơn là hoá đơn: một bàn gọi nhiều lần vẫn là một.
	OrderCount       int64   `json:"order_count"`
	OrderPercent     int64   `json:"order_percent"`
	TotalVnd         int64   `json:"total_vnd"`
	PerOrderVnd      *int64  `json:"per_order_vnd"`
	PortionsPerOrder *string `json:"portions_per_order"`
	TopCombo         *string `json:"top_combo"`
	PeakFrom         *string `json:"peak_from"`
	PeakTo           *string `json:"peak_to"`
}

// KhachQuayLai đếm người của đơn web và điện thoại. Khách ngồi bàn không để lại dấu nên không ở đây.
type KhachQuayLai struct {
	People          int64   `json:"people"`
	Orders          int64   `json:"orders"`
	OrdersPerPerson *string `json:"orders_per_person"`
	// Đơn không nhận ra được của ai: tài khoản đã xoá, số máy viết sai.
	UnidentifiedOrders int64 `json:"unidentified_orders"`
	// Khách cũ là người có đơn trước ngày đầu kỳ. Ba số null khi máy chưa có số trước kỳ này: lúc ấy ai cũng như khách mới.
	NewPeople        *int64 `json:"new_people"`
	ReturningOrders  *int64 `json:"returning_orders"`
	ReturningPercent *int64 `json:"returning_percent"`
	// Cùng phép của kỳ trước; null khi chưa có kỳ trước để so.
	PreviousReturningPercent *int64 `json:"previous_returning_percent"`
}

type LuaChonKhach struct {
	Name     string `json:"name"`
	Quantity int64  `json:"quantity"`
	Percent  int64  `json:"percent"`
}

type NhomLuaChon struct {
	Name     string         `json:"name"`
	Quantity int64          `json:"quantity"`
	Options  []LuaChonKhach `json:"options"`
}

type NhuCauKhach struct {
	Choices []NhomLuaChon `json:"choices"`
	// Đơn giao đặt trong giờ quán không giao kịp, phải hẹn sau giờ kết thúc.
	LateDeliveryOrders int64  `json:"late_delivery_orders"`
	LateFrom           string `json:"late_from"`
	LateTo             string `json:"late_to"`
}

type SaoBan struct {
	Tables  int64   `json:"tables"`
	Average *string `json:"average"`
}

type MotMucSao struct {
	Stars int64 `json:"stars"`
	Count int64 `json:"count"`
}

type SaoKy struct {
	Count           int64       `json:"count"`
	Tables          int64       `json:"tables"`
	Average         *string     `json:"average"`
	PreviousAverage *string     `json:"previous_average"`
	ByStars         []MotMucSao `json:"by_stars"`
	// Bàn có lần đợi từ wait_minutes phút, và bàn không có. Average null khi bên ấy chưa đủ min_tables bàn.
	LongWait    SaoBan `json:"long_wait"`
	ShortWait   SaoBan `json:"short_wait"`
	WaitMinutes int64  `json:"wait_minutes"`
	MinTables   int64  `json:"min_tables"`
}

type KhachCuaKy struct {
	Period    DauKy        `json:"period"`
	Rules     LuatNhom     `json:"rules"`
	Groups    []NhomKhach  `json:"groups"`
	Returning KhachQuayLai `json:"returning"`
	Needs     NhuCauKhach  `json:"needs"`
	Ratings   SaoKy        `json:"ratings"`
	Angle     string       `json:"angle"`
	ReadAt    time.Time    `json:"read_at"`
}

// dongKhach là những hoá đơn giống nhau ở mọi điều dùng để chia nhóm; combo khác 0 thì dòng ấy là số suất đã gọi.
type dongKhach struct {
	loai         string
	giao         bool
	thu, nuaGio  int32
	suat         int64
	combo        int64
	ten          string
	don, tien, n int64
}

type nguoiKhach struct {
	soMay, soTaiKhoan string
	taiKhoan          int64
	daXoa             bool
	dau               string
	don, donTruoc     int64
}

type saoCuaBan struct {
	phien, sao, giayDoi int64
	thieuVet            bool
}

func (s *Service) DocKhachKy(ctx context.Context, nguoi int64, period, date string) (out KhachCuaKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docKhachKy(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docKhachKy(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out KhachCuaKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	d, repo := ky.Dau, newRepository(tx)
	out = KhachCuaKy{Period: d, ReadAt: moc, Rules: LuatNhom{QuickFrom: gioNua(nuaGioAnNhanh), QuickTo: gioNua(nuaGioHetAn), QuickMaxPortions: SuatAnNhanh, BigMinPortions: SuatDong}}
	dong, err := repo.docKhachNhom(ctx, d.From, d.To)
	if err != nil {
		return out, err
	}
	out.Groups = chiaNhomKhach(dong)
	nguoi, err := repo.docKhachNguoi(ctx, d)
	if err != nil {
		return out, err
	}
	out.Returning = demKhachQuayLai(nguoi, d)
	out.Needs = NhuCauKhach{LateDeliveryOrders: donGiaoPhaiHen(dong), LateFrom: gioNua(nuaGioHenTu), LateTo: gioNua(nuaGioHenDen)}
	if out.Needs.Choices, err = repo.docKhachLuaChon(ctx, d.From, d.To); err != nil {
		return out, err
	}
	sao, err := repo.docKhachSao(ctx, d.From, d.To)
	if err != nil {
		return out, err
	}
	out.Ratings = gomSao(sao)
	out.Angle = gocKhach(out.Ratings)
	if d.PreviousComparable {
		cu, e := repo.docKhachSao(ctx, d.PreviousFrom, d.PreviousTo)
		if e != nil {
			return out, e
		}
		out.Ratings.PreviousAverage = gomSao(cu).Average
	}
	return out, nil
}

func gioNua(o int) string {
	return time.Time{}.Add(time.Duration(o) * 30 * time.Minute).Format("15:04")
}

// nhomCua xếp một hoá đơn vào đúng một nhóm: loại đơn trước, rồi số suất, thứ và giờ gọi món đầu tiên.
func nhomCua(x dongKhach) string {
	switch {
	case x.loai == loaiPhienBan && x.thu >= 6 && x.suat >= SuatDong:
		return NhomBanDong
	case x.loai == loaiPhienBan && x.thu <= 5 && x.suat <= SuatAnNhanh && x.nuaGio >= nuaGioAnNhanh && x.nuaGio < nuaGioHetAn:
		return NhomAnNhanh
	case x.loai == loaiPhienBan:
		return NhomBanKhac
	case x.loai == loaiGoiTruoc && x.suat >= SuatDong:
		return NhomDatNhieu
	case x.loai == loaiGiao || x.giao:
		return NhomGiao
	}
	return NhomGheLay
}

func chiaNhomKhach(dong []dongKhach) []NhomKhach {
	type gom struct {
		NhomKhach
		suat  int64
		gio   [soOGio]int64
		combo map[int64]int64
	}
	theo, ten, ds := map[string]*gom{}, map[int64]string{}, []*gom{}
	for _, x := range dong {
		ma := nhomCua(x)
		g := theo[ma]
		if g == nil {
			g = &gom{NhomKhach: NhomKhach{Code: ma}, combo: map[int64]int64{}}
			theo[ma], ds = g, append(ds, g)
		}
		if x.combo != 0 {
			g.combo[x.combo] += x.n
			ten[x.combo] = x.ten
			continue
		}
		g.OrderCount += x.don
		g.TotalVnd += x.tien
		g.suat += x.don * x.suat
		if o := x.nuaGio - nuaGioMoQuan; o >= 0 && o < soOGio {
			g.gio[o] += x.don
		}
	}
	slices.SortFunc(ds, func(a, b *gom) int {
		return cmp.Or(cmp.Compare(b.OrderCount, a.OrderCount), cmp.Compare(b.TotalVnd, a.TotalVnd), cmp.Compare(a.Code, b.Code))
	})
	var tong int64
	phan := make([]int64, len(ds))
	for i, g := range ds {
		phan[i], tong = g.OrderCount, tong+g.OrderCount
	}
	pts := make([]int64, len(ds))
	if tong > 0 {
		pts = phanTramDu100(phan, tong)
	}
	out := make([]NhomKhach, 0, len(ds))
	for i, g := range ds {
		g.OrderPercent, g.PerOrderVnd, g.PortionsPerOrder = pts[i], ChiaTron(g.TotalVnd, g.OrderCount), motLe(g.suat, g.OrderCount)
		g.PeakFrom, g.PeakTo, _ = nhipngay.KhoangDong(g.gio)
		var nhat int64
		for id, n := range g.combo {
			if g.TopCombo == nil || n > g.combo[nhat] || n == g.combo[nhat] && id < nhat {
				t := ten[id]
				nhat, g.TopCombo = id, &t
			}
		}
		out = append(out, g.NhomKhach)
	}
	return out
}

func donGiaoPhaiHen(dong []dongKhach) (n int64) {
	for _, x := range dong {
		if x.loai == loaiGiao && x.nuaGio >= nuaGioHenTu && x.nuaGio < nuaGioHenDen {
			n += x.don
		}
	}
	return n
}

// khoaKhach là người đứng sau một đơn: số máy đã chuẩn hoá, hay mã tài khoản khi tài khoản không có số.
type khoaKhach struct {
	so string
	id int64
}

// aiDat gộp số máy trên đơn với tài khoản mang cùng số. Đơn gắn tài khoản thì là của chủ tài khoản, dù số người nhận khác. Tài khoản đã xoá thì đơn
// ấy không còn là của ai, kể cả khi trên đơn vẫn còn số máy.
func aiDat(x nguoiKhach) (khoaKhach, bool) {
	so := x.soMay
	if x.taiKhoan != 0 {
		if x.daXoa {
			return khoaKhach{}, false
		}
		if x.soTaiKhoan == "" {
			return khoaKhach{id: x.taiKhoan}, true
		}
		so = x.soTaiKhoan
	}
	loai, chuan, err := dinhdanh.ChuanHoa(so)
	if err != nil || loai != dinhdanh.DienThoai {
		return khoaKhach{}, false
	}
	return khoaKhach{so: chuan}, true
}

func demKhachQuayLai(ds []nguoiKhach, d DauKy) (out KhachQuayLai) {
	type nguoi struct {
		dau           string
		don, donTruoc int64
	}
	theo := map[khoaKhach]*nguoi{}
	for _, x := range ds {
		k, co := aiDat(x)
		if !co {
			out.UnidentifiedOrders += x.don
			continue
		}
		n := theo[k]
		if n == nil {
			n = &nguoi{dau: x.dau}
			theo[k] = n
		}
		n.dau = min(n.dau, x.dau)
		n.don += x.don
		n.donTruoc += x.donTruoc
	}
	var moi, cu, donTruoc, cuTruoc int64
	for _, n := range theo {
		if n.don > 0 {
			out.People++
			out.Orders += n.don
			if n.dau < d.From {
				cu += n.don
			} else {
				moi++
			}
		}
		donTruoc += n.donTruoc
		if n.dau < d.PreviousFrom {
			cuTruoc += n.donTruoc
		}
	}
	out.OrdersPerPerson = motLe(out.Orders, out.People)
	if d.FirstSaleDate != nil && *d.FirstSaleDate < d.From {
		out.NewPeople, out.ReturningOrders, out.ReturningPercent = &moi, &cu, ChiaTron(cu*100, out.Orders)
	}
	if d.PreviousComparable && d.FirstSaleDate != nil && *d.FirstSaleDate < d.PreviousFrom {
		out.PreviousReturningPercent = ChiaTron(cuTruoc*100, donTruoc)
	}
	return out
}

func gomSao(ds []saoCuaBan) SaoKy {
	out := SaoKy{ByStars: []MotMucSao{}, WaitMinutes: int64(tongquan.ChoMonToiThieu / time.Minute), MinTables: BanToiThieuSao}
	muc := map[int64]int64{}
	var tong int64
	type ben struct {
		ban       map[int64]bool
		luot, sao int64
	}
	lau, nhanh, tatCa := ben{ban: map[int64]bool{}}, ben{ban: map[int64]bool{}}, map[int64]bool{}
	for _, x := range ds {
		muc[x.sao]++
		tong += x.sao
		tatCa[x.phien] = true
		b := &nhanh
		switch {
		case x.giayDoi >= int64(tongquan.ChoMonToiThieu/time.Second):
			b = &lau
		case x.giayDoi < 0 || x.thieuVet:
			// Không biết đợi bao lâu thì không gọi là phục vụ nhanh.
			continue
		}
		b.ban[x.phien] = true
		b.luot++
		b.sao += x.sao
	}
	out.Count, out.Tables, out.Average = int64(len(ds)), int64(len(tatCa)), motLe(tong, int64(len(ds)))
	for s := int64(5); s >= 1; s-- {
		out.ByStars = append(out.ByStars, MotMucSao{Stars: s, Count: muc[s]})
	}
	doc := func(b ben) SaoBan {
		x := SaoBan{Tables: int64(len(b.ban))}
		if x.Tables >= BanToiThieuSao {
			x.Average = motLe(b.sao, b.luot)
		}
		return x
	}
	out.LongWait, out.ShortWait = doc(lau), doc(nhanh)
	return out
}
