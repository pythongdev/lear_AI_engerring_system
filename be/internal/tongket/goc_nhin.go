package tongket

import (
	"context"
	"time"

	"banhcuon/be/internal/nhipngay"
	"github.com/jackc/pgx/v5"
)

// TKY-25 — Quán nhìn từ sáu góc và Chỗ quán dễ khựng lại (ADR-187 điểm 7; shop-facts §8.6 điểm 27, 32). Không có phép tính riêng: mỗi cửa của khối xét
// góc của chính nó trên số nó đang trả, nên cửa nào lỗi thì chỉ góc ấy trống. Thiếu nguồn là chưa đủ số, không bao giờ là ổn.
const (
	GocOn    = "ok"
	GocDeY   = "watch"
	GocThieu = "not_enough"
)

// Mốc Để ý. Mốc lãi dùng chung MocLai với khối Có nên mở rộng chưa.
const (
	MocBanGiam     = 5  // tiền bán giảm từ chừng này phần trăm
	MocSaoPhanMuoi = 40 // dưới 4,0 sao, so trên số một chữ số lẻ đang bày
	SaoToiThieu    = 5  // từ chừng này lượt chấm mới xét
	MocTronTru     = 60 // dưới chừng này phần trăm ngày trơn tru
)

func deY(co bool) string {
	if co {
		return GocDeY
	}
	return GocOn
}

// NenGoc nói nhãn xét trên phần nào của kỳ. Hôm nay còn đang bán thì đứng ngoài: buổi sáng mới bán vài đơn không phải tiền bán giảm hay lãi kém. Percent là số đem
// so với mốc: phần trăm đổi tiền bán, hay phần trăm lãi; nil khi chưa ngày nào bán xong hoặc chưa so được.
type NenGoc struct {
	To      string `json:"to"`
	Percent *int64 `json:"percent"`
	// MissingCosts: các ngày ấy còn khoản chưa trừ vào lãi, nên lãi đang cao hơn thật. Bán hàng luôn là false.
	MissingCosts bool `json:"missing_costs"`
}

// ngayXong là ngày cuối của kỳ đã hết giờ bán.
func ngayXong(d DauKy, moc time.Time) (string, error) {
	if d.To == d.Today && !nhipngay.HetGioBan(moc) {
		return congNgay(d.To, -1)
	}
	return d.To, nil
}

// doiNgayXong là phần trăm đổi tiền bán của các ngày đã xong so với đúng chừng ấy ngày đầu của kỳ trước; kỳ xong hết thì bằng số của khối Nhìn chung.
func doiNgayXong(ky KyDai, xong string) *int64 {
	nay, truoc := ky.Nay, ky.Truoc
	if !ky.Dau.PreviousComparable {
		return nil
	}
	if xong < ky.Dau.To {
		nay = nay[:len(nay)-1]
		truoc = truoc[:min(len(truoc), len(nay))]
	}
	return PhanTramDoi(tongBan(nay), soNgayBan(nay), tongBan(truoc), soNgayBan(truoc))
}

func tongBan(ds []NgayKy) (tien int64) {
	for _, x := range ds {
		tien += x.TotalVnd
	}
	return tien
}

func gocBanHang(doi *int64) string {
	if doi == nil {
		return GocThieu
	}
	return deY(*doi <= -MocBanGiam)
}

func gocKhach(s SaoKy) string {
	if s.Average == nil || s.Count < SaoToiThieu {
		return GocThieu
	}
	return deY(phanMuoi(*s.Average) < MocSaoPhanMuoi)
}

// gocVanHanh: ngày chưa đủ số mà không đổi được kết quả thì vẫn kết luận, cùng phép với điều kiện trơn tru của khối mở rộng.
func gocVanHanh(so SoVanHanh) string {
	switch theoCan(so.Days, so.SmoothDays, so.IncompleteDays, MocTronTru, 100) {
	case MrDat:
		return GocOn
	case MrChua:
		return GocDeY
	}
	return GocThieu
}

// DuNguoiKy đếm trên các ngày bán đã xong. UnrecordedDays là ngày chưa khai đủ để biết.
type DuNguoiKy struct {
	Days            int64 `json:"days"`
	ShortHandedDays int64 `json:"short_handed_days"`
	UnrecordedDays  int64 `json:"unrecorded_days"`
}

func duNguoi(ngay []ngayVanHanh) DuNguoiKy {
	out := DuNguoiKy{Days: int64(len(ngay))}
	for _, x := range ngay {
		switch x.xet(DkNguoi) {
		case vuong:
			out.ShortHandedDays++
		case chuaGhi:
			out.UnrecordedDays++
		}
	}
	return out
}

func gocConNguoi(x DuNguoiKy) string {
	if x.ShortHandedDays == 0 && (x.Days == 0 || x.UnrecordedDays > 0) {
		return GocThieu
	}
	return deY(x.ShortHandedDays > 0)
}

// gocTaiChinh: còn khoản chưa ghi thì lãi đang cao hơn thật, nên từ mốc trở lên chưa kết luận được, dưới mốc thì đã chắc.
func gocTaiChinh(lai *LaiKy) string {
	switch {
	case lai == nil || lai.ProfitPercent == nil:
		return GocThieu
	case *lai.ProfitPercent < MocLai:
		return GocDeY
	case lai.Status == ConThieu:
		return GocThieu
	}
	return GocOn
}

// gocKeToan: ngày đóng không đếm thì không ai biết khớp hay lệch, nên góc không được nói ổn (ADR-187 điểm 3).
func gocKeToan(k KetKy) string {
	if k.AttentionDays == 0 && (k.Days == 0 || k.UncountedDays > 0) {
		return GocThieu
	}
	return deY(k.AttentionDays > 0)
}

// KenhKy là một dòng của phần Bán qua đâu. Percent tính trên tiền bán của kỳ; null khi kỳ không bán được đồng nào.
type KenhKy struct {
	GroupCode     string `json:"group_code"`
	TotalVnd      int64  `json:"total_vnd"`
	OrderCount    int64  `json:"order_count"`
	Percent       *int64 `json:"percent"`
	PerOrderVnd   *int64 `json:"per_order_vnd"`
	ChangePercent *int64 `json:"change_percent"`
}

func kenhKy(so SoKyDai, doi DoiKy) []KenhKy {
	out := make([]KenhKy, 0, len(so.ByChannel))
	for i, k := range so.ByChannel {
		x := KenhKy{GroupCode: k.GroupCode, TotalVnd: k.TotalVnd, OrderCount: k.OrderCount, PerOrderVnd: ChiaTron(k.TotalVnd, k.OrderCount), ChangePercent: doi.ByChannel[i].ChangePercent}
		if so.Revenue.TotalVnd > 0 {
			p := phanTramGan(k.TotalVnd, so.Revenue.TotalVnd)
			x.Percent = &p
		}
		out = append(out, x)
	}
	return out
}

// Bốn chỗ quán dễ khựng lại. Chỗ nào chưa có số thì không nêu.
const (
	RuiMotNguoi  = "one_person_station"
	RuiNguyen    = "top_supply"
	RuiCuoiTuan  = "weekend"
	RuiDongCua   = "closure"
	rauLenGia    = 10 // phép thử: thứ tốn nhất lên giá chừng này phần trăm
	ngayMotTuan  = 7
	ngayTinhLich = 30
)

// RuiRo mang số làm chứng; ô không thuộc mã ấy là null.
type RuiRo struct {
	Code string `json:"code"`
	// one_person_station: các trạm chỉ một người làm được. Mã trạm, không tên người.
	StationCodes []string `json:"station_codes"`
	// top_supply: tên thứ tốn nhất.
	Name *string `json:"name"`
	// top_supply: phần của tiền nguyên liệu; weekend: phần tiền bán của thứ Bảy, Chủ nhật.
	Percent *int64 `json:"percent"`
	// top_supply: mức lên giá đem thử.
	RisePercent *int64 `json:"rise_percent"`
	// one_person_station: tiền bán mỗi ngày bán; top_supply: lãi bớt mỗi tháng nếu lên giá; closure: lãi bớt khi nghỉ một tuần, null khi lãi còn thiếu số.
	AmountVnd *int64 `json:"amount_vnd"`
	// closure: khoản trả theo tháng vẫn phải trả.
	MonthlyVnd *int64 `json:"monthly_vnd"`
}

func docRuiRo(ctx context.Context, tx pgx.Tx, d DauKy, nay []NgayKy, soNgay int64) ([]RuiRo, error) {
	out := []RuiRo{}
	xong := d.To
	if d.To == d.Today {
		var err error
		if xong, err = congNgay(d.To, -1); err != nil {
			return out, err
		}
	}
	if soNgay == 0 {
		return out, nil
	}
	tram, err := newRepository(tx).docTramNguoi(ctx)
	if err != nil {
		return out, err
	}
	lai, err := DocLaiCacNgay(ctx, tx, d.From, xong, d.FirstSaleDate)
	if err != nil {
		return out, err
	}
	gop, err := GopLai(lai)
	if err != nil {
		return out, err
	}
	for _, x := range []*RuiRo{ruiMotNguoi(tram, gop, soNgay), ruiNguyenLieu(lai, soNgay), ruiCuoiTuan(nay, xong), ruiDongCua(gop, int64(len(lai)), soNgay)} {
		if x != nil {
			if x.StationCodes == nil {
				x.StationCodes = []string{}
			}
			out = append(out, *x)
		}
	}
	return out, nil
}

func ruiMotNguoi(tram TramKy, gop *LaiKy, soNgay int64) *RuiRo {
	x := RuiRo{Code: RuiMotNguoi}
	for _, t := range tram.Items {
		if tram.Recorded && t.People == 1 {
			x.StationCodes = append(x.StationCodes, t.StationCode)
		}
	}
	if len(x.StationCodes) == 0 || gop == nil {
		return nil
	}
	x.AmountVnd = ChiaTron(gop.RevenueVnd, soNgay)
	return &x
}

func ruiNguyenLieu(lai []DayProfit, soNgay int64) *RuiRo {
	tien, ten := map[int64]int64{}, map[int64]string{}
	var tong, dau int64
	for _, d := range lai {
		for _, x := range d.Supplies.Items {
			if x.CostVnd != nil {
				tien[x.SupplyItemID] += *x.CostVnd
				ten[x.SupplyItemID] = x.Name
				tong += *x.CostVnd
			}
		}
	}
	for id, t := range tien {
		if dau == 0 || t > tien[dau] || t == tien[dau] && id < dau {
			dau = id
		}
	}
	if tong <= 0 {
		return nil
	}
	n, p, len10 := ten[dau], phanTramGan(tien[dau], tong), int64(rauLenGia)
	return &RuiRo{Code: RuiNguyen, Name: &n, Percent: &p, RisePercent: &len10, AmountVnd: ChiaTron(tien[dau]*ngayTinhLich*rauLenGia, soNgay*100)}
}

func ruiCuoiTuan(ngay []NgayKy, xong string) *RuiRo {
	var tong, cuoi, nCuoi, nThuong int64
	for _, x := range ngay {
		d, err := time.Parse(time.DateOnly, x.SaleDate)
		if err != nil || x.OrderCount == 0 || x.SaleDate > xong {
			continue
		}
		tong += x.TotalVnd
		if d.Weekday() == time.Saturday || d.Weekday() == time.Sunday {
			cuoi += x.TotalVnd
			nCuoi++
		} else {
			nThuong++
		}
	}
	if nCuoi == 0 || nThuong == 0 || tong <= 0 {
		return nil
	}
	p := phanTramGan(cuoi, tong)
	return &RuiRo{Code: RuiCuoiTuan, Percent: &p}
}

// ruiDongCua: quán nghỉ thì mất phần lãi, còn khoản trả theo tháng vẫn phải trả nên cộng lại vào phần mất.
func ruiDongCua(gop *LaiKy, ngayLich, soNgay int64) *RuiRo {
	if gop == nil {
		return nil
	}
	thang, _, _ := tienKhoan(gop, KhoanThang)
	if thang <= 0 {
		return nil
	}
	x := RuiRo{Code: RuiDongCua, MonthlyVnd: ChiaTron(thang*ngayTinhLich, ngayLich)}
	if mat := gop.ProfitVnd + thang; gop.Status != ConThieu && mat > 0 {
		x.AmountVnd = ChiaTron(mat*ngayMotTuan, soNgay)
	}
	return &x
}
