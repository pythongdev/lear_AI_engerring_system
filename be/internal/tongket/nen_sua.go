package tongket

import (
	"context"
	"time"

	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// TKY-13 — Nên sửa gì trước (ADR-186 điểm 7, 9): năm luật cố định theo thứ tự khách thấy rõ nhất, lấy số từ các khối đã có. Màn viết câu theo mã.
// Cùng danh sách với improvement_trial_fix_check.
const (
	SuaCho       = "waiting"
	SuaGiaMua    = "supply_price"
	SuaThieuTay  = "short_handed"
	SuaMonXuong  = "dish_down"
	SuaKet       = "cash"
	toiDaViecSua = 4
	mocGiaLen    = 3  // giá mua lên từ chừng này phần trăm mới nêu
	mocCuoiTuan  = 60 // từ chừng này phần trăm bàn đợi lâu rơi vào thứ Bảy, Chủ nhật thì gợi ý riêng cho cuối tuần
)

// ViecSua mang mã việc, số đo gợi ý và số làm chứng; ô không thuộc mã ấy là null.
type ViecSua struct {
	Code        string `json:"code"`
	MetricCode  string `json:"metric_code"`
	MenuItemID  *int64 `json:"menu_item_id"`
	MenuComboID *int64 `json:"menu_combo_id"`
	// Tên nguyên liệu hay món.
	Name *string `json:"name"`
	// waiting: số bàn đợi lâu, phần rơi vào cuối tuần, và có nên lo riêng cuối tuần không.
	LongWaitTables *int64 `json:"long_wait_tables"`
	WeekendPercent *int64 `json:"weekend_percent"`
	WeekendFocus   *bool  `json:"weekend_focus"`
	// waiting, short_handed, cash: số ngày vướng.
	Days *int64 `json:"days"`
	// short_handed: phút chờ giờ đông trung bình của những ngày thiếu người.
	PeakWaitMinutes *string `json:"peak_wait_minutes"`
	// supply_price, dish_down: phần trăm đổi; supply_price còn có nguyên liệu trên tiền bán.
	ChangePercent  *int64 `json:"change_percent"`
	RevenuePercent *int64 `json:"revenue_percent"`
	// dish_down: suất mỗi ngày bán ở khoảng so và ở kỳ này.
	BasePerSaleDay *string `json:"base_per_sale_day"`
	PerSaleDay     *string `json:"per_sale_day"`
	// cash: tối đa bốn ngày gần nhất.
	Dates []string `json:"dates"`
}

type NenSuaKy struct {
	Period DauKy     `json:"period"`
	Fixes  []ViecSua `json:"fixes"`
	Risks  []RuiRo   `json:"risks"`
	ReadAt time.Time `json:"read_at"`
}

func (s *Service) DocNenSua(ctx context.Context, nguoi int64, period, date string) (out NenSuaKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docNenSua(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docNenSua(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out NenSuaKy, err error) {
	vh, ngay, err := docVanHanhCacNgay(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	nl, err := docNguyenLieuKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	mon, err := docMonKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	out = NenSuaKy{Period: vh.Period, Fixes: chonViecSua(vh, ngay, nl, mon), ReadAt: moc}
	nay, err := newRepository(tx).docTungNgay(ctx, vh.Period.From, vh.Period.To)
	if err != nil {
		return out, err
	}
	out.Risks, err = docRuiRo(ctx, tx, vh.Period, nay, int64(len(ngay)))
	return out, err
}

func chonViecSua(vh VanHanhKy, ngay []ngayVanHanh, nl NguyenLieuCuaKy, mon MonCuaKy) []ViecSua {
	out := []ViecSua{}
	for _, x := range []*ViecSua{suaCho(vh, ngay), suaGiaMua(nl), suaThieuTay(ngay), suaMonXuong(mon), suaKet(ngay)} {
		if x != nil && len(out) < toiDaViecSua {
			if x.Dates == nil {
				x.Dates = []string{}
			}
			out = append(out, *x)
		}
	}
	return out
}

// suaCho chỉ nêu khi có ngày vướng thật (quá ba bàn đợi lâu): lẻ một bàn trong cả tháng không phải việc cần sửa trước.
func suaCho(vh VanHanhKy, ngay []ngayVanHanh) *ViecSua {
	var vuongNgay, cuoiTuan int64
	for _, x := range ngay {
		if x.xet(DkDoi) == vuong {
			vuongNgay++
		}
		if d, err := time.Parse(time.DateOnly, x.ngay); err == nil && (d.Weekday() == time.Saturday || d.Weekday() == time.Sunday) {
			lau, _ := x.banDoi()
			cuoiTuan += lau
		}
	}
	if vuongNgay == 0 {
		return nil
	}
	n := vh.Current.LongWaitTables
	p := ChiaTron(cuoiTuan*100, n)
	rieng := *p >= mocCuoiTuan
	return &ViecSua{Code: SuaCho, MetricCode: DoBanDoi, LongWaitTables: &n, WeekendPercent: p, WeekendFocus: &rieng, Days: &vuongNgay}
}

// suaGiaMua lấy thứ lên giá nhiều nhất; price_changes đã xếp thứ lên giá đứng trước.
func suaGiaMua(nl NguyenLieuCuaKy) *ViecSua {
	if len(nl.PriceChanges) == 0 || nl.PriceChanges[0].ChangePercent < mocGiaLen {
		return nil
	}
	x := nl.PriceChanges[0]
	return &ViecSua{Code: SuaGiaMua, MetricCode: DoNguyen, Name: &x.Name, ChangePercent: &x.ChangePercent, RevenuePercent: nl.RevenuePercent}
}

func suaThieuTay(ngay []ngayVanHanh) *ViecSua {
	thieu := []ngayVanHanh{}
	for _, x := range ngay {
		if x.xet(DkNguoi) == vuong {
			thieu = append(thieu, x)
		}
	}
	if len(thieu) == 0 {
		return nil
	}
	so := gomVanHanh(thieu)
	return &ViecSua{Code: SuaThieuTay, MetricCode: DoCho, Days: &so.Days, PeakWaitMinutes: so.PeakWaitMinutes}
}

// suaMonXuong lấy món hay suất bớt nhiều suất một ngày nhất, không lấy phần trăm lớn nhất: món bán hai suất một ngày rớt nửa cũng chỉ mất một suất.
func suaMonXuong(mon MonCuaKy) *ViecSua {
	var chon *ViecSua
	var bot int64
	xet := func(ds []MonTrongKy, suat bool) {
		for _, x := range ds {
			if x.Movement != MonXuong || x.PerSaleDay == nil || x.BasePerSaleDay == nil {
				continue
			}
			b := phanMuoi(*x.BasePerSaleDay) - phanMuoi(*x.PerSaleDay)
			if b <= bot {
				continue
			}
			bot = b
			id, ten := x.ID, x.Name
			chon = &ViecSua{Code: SuaMonXuong, MetricCode: DoMon, Name: &ten, ChangePercent: x.ChangePercent, BasePerSaleDay: x.BasePerSaleDay, PerSaleDay: x.PerSaleDay}
			if suat {
				chon.MenuComboID = &id
			} else {
				chon.MenuItemID = &id
			}
		}
	}
	// Suất trước: suất và món trong nó cùng rớt bằng nhau thì nêu suất, là thứ khách gọi.
	xet(mon.Combos, true)
	xet(mon.Items, false)
	return chon
}

// phanMuoi đọc lại chuỗi một số lẻ của motLe thành số phần mười.
func phanMuoi(s string) (n int64) {
	for _, c := range s {
		if c >= '0' && c <= '9' {
			n = n*10 + int64(c-'0')
		}
	}
	return n
}

// suaKet nêu ngày đã đếm mà chưa đối soát; ngày chưa đếm chỉ nêu khi đã có màn để đếm.
func suaKet(ngay []ngayVanHanh) *ViecSua {
	out := &ViecSua{Code: SuaKet, MetricCode: DoChuaXong, Dates: []string{}}
	var n int64
	for i := len(ngay) - 1; i >= 0; i-- {
		kq := ngay[i].xet(DkKet)
		if kq == vuong || kq == chuaGhi && !chuaCoManGhi[DkKet] {
			n++
			if len(out.Dates) < soNgayVuong {
				out.Dates = append(out.Dates, ngay[i].ngay)
			}
		}
	}
	if n == 0 {
		return nil
	}
	out.Days = &n
	return out
}
