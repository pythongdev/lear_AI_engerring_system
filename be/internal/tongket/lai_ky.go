package tongket

import (
	"context"
	"fmt"
	"math"
	"sort"

	"banhcuon/be/internal/khoanchi"
	"github.com/jackc/pgx/v5"
)

// Lãi cả kỳ là tổng lãi từng ngày của ADR-182, không có công thức thứ hai (ADR-186 điểm 3).

// Mã các khoản, cùng chữ với lines của lời lãi một ngày.
const (
	KhoanNguyenLieu = "supplies"
	KhoanCong       = "wages"
	KhoanThang      = "monthly_expenses"
	KhoanKhac       = "other_expenses"
	KhoanThuong     = "holiday_bonuses"
)

// KhoanKy là một khoản của kỳ; khoản tháng và chi khác tách theo từng loại chi.
type KhoanKy struct {
	Code              string  `json:"code"`
	ExpenseCategoryID *int64  `json:"expense_category_id"`
	Name              *string `json:"name"`
	AmountVnd         *int64  `json:"amount_vnd"`
	RevenuePercent    *int64  `json:"revenue_percent"`
	Status            string  `json:"status"`
}

// ThieuKy là một thứ còn thiếu số và số ngày thiếu. Tiền công không mang tên người (sổ lane, L4).
type ThieuKy struct {
	Code string  `json:"code"`
	Name *string `json:"name"`
	Days int64   `json:"days"`
}

type LaiKy struct {
	From            string    `json:"from"`
	To              string    `json:"to"`
	RevenueVnd      int64     `json:"revenue_vnd"`
	ExpenseTotalVnd int64     `json:"expense_total_vnd"`
	ProfitVnd       int64     `json:"profit_vnd"`
	ProfitPercent   *int64    `json:"profit_percent"`
	Status          string    `json:"status"`
	MissingDays     int64     `json:"missing_days"`
	ProvisionalDays int64     `json:"provisional_days"`
	Items           []KhoanKy `json:"items"`
	Missing         []ThieuKy `json:"missing"`
}

// DocLaiCacNgay đọc lãi từng ngày của một khoảng, bỏ những ngày trước ngày đầu tiên có số: lúc ấy quán chưa ghi vào máy, trừ tiền nhà của
// những ngày ấy là lỗ giả. nil khi cả khoảng nằm trước.
func DocLaiCacNgay(ctx context.Context, tx pgx.Tx, tu, den string, dauCoSo *string) ([]DayProfit, error) {
	if dauCoSo == nil || den < *dauCoSo {
		return nil, nil
	}
	return DocLoiLaiKhoang(ctx, tx, max(tu, *dauCoSo), den)
}

// GopLai cộng các ngày liền nhau thành một kỳ; nil khi không có ngày nào.
func GopLai(ngay []DayProfit) (*LaiKy, error) {
	if len(ngay) == 0 {
		return nil, nil
	}
	out := &LaiKy{From: ngay[0].SaleDate, To: ngay[len(ngay)-1].SaleDate, Status: DaChot, Missing: []ThieuKy{}}
	gom := gomKy{thu: map[khoaKhoan]*khoanGom{}, thieu: map[khoaThieu]int64{}}
	gom.cho(khoaKhoan{KhoanNguyenLieu, 0}, "")
	gom.cho(khoaKhoan{KhoanCong, 0}, "")
	for _, d := range ngay {
		out.RevenueVnd += d.RevenueVnd
		out.ExpenseTotalVnd += d.ExpenseTotalVnd
		out.ProfitVnd += d.ProfitVnd
		out.Status = kemHon(out.Status, d.Status)
		switch d.Status {
		case ConThieu:
			out.MissingDays++
		case TamTinh:
			out.ProvisionalDays++
		}
		gom.ngay(d)
	}
	var tong int64
	for _, k := range gom.xep() {
		x := KhoanKy{Code: k.ma, AmountVnd: k.tien, Status: k.trangThai}
		if k.loai != 0 {
			id, ten := k.loai, k.ten
			x.ExpenseCategoryID, x.Name = &id, &ten
		}
		if k.tien != nil {
			if *k.tien > math.MaxInt64-tong {
				return nil, fmt.Errorf("tổng tiền chi của kỳ vượt giới hạn int64")
			}
			tong += *k.tien
		}
		out.Items = append(out.Items, x)
	}
	// Chốt chặn: các khoản đã tách phải cộng lại đúng bằng tổng chi của từng ngày, lệch một đồng là lỗi chứ không bày.
	if tong != out.ExpenseTotalVnd || out.ProfitVnd != out.RevenueVnd-tong {
		return nil, fmt.Errorf("lãi kỳ %s–%s: các khoản cộng %d, từng ngày cộng %d", out.From, out.To, tong, out.ExpenseTotalVnd)
	}
	out.chiaPhanTram()
	for k, n := range gom.thieu {
		x := ThieuKy{Code: k.ma, Days: n}
		if k.ten != "" {
			ten := k.ten
			x.Name = &ten
		}
		out.Missing = append(out.Missing, x)
	}
	sort.Slice(out.Missing, func(i, j int) bool {
		a, b := out.Missing[i], out.Missing[j]
		if a.Days != b.Days {
			return a.Days > b.Days
		}
		if a.Code != b.Code {
			return a.Code < b.Code
		}
		return a.Name != nil && b.Name != nil && *a.Name < *b.Name
	})
	return out, nil
}

// chiaPhanTram theo đúng luật của một ngày (ADR-182 điểm 11).
func (p *LaiKy) chiaPhanTram() {
	if p.RevenueVnd <= 0 {
		return
	}
	var co []int
	var phan []int64
	for i, x := range p.Items {
		if x.AmountVnd != nil {
			co, phan = append(co, i), append(phan, *x.AmountVnd)
		}
	}
	pts := phanTramCacPhan(append(phan, p.ProfitVnd), p.RevenueVnd)
	for i, vi := range co {
		p.Items[vi].RevenuePercent = &pts[i]
	}
	p.ProfitPercent = &pts[len(pts)-1]
}

func kemHon(a, b string) string {
	bac := map[string]int{DaChot: 0, TamTinh: 1, ConThieu: 2}
	if bac[b] > bac[a] {
		return b
	}
	return a
}

type khoaKhoan struct {
	ma   string
	loai int64
}

type khoaThieu struct{ ma, ten string }

type khoanGom struct {
	khoaKhoan
	ten       string
	tien      *int64
	trangThai string
}

type gomKy struct {
	thu   map[khoaKhoan]*khoanGom
	thieu map[khoaThieu]int64
}

func (g gomKy) cho(k khoaKhoan, ten string) *khoanGom {
	x := g.thu[k]
	if x == nil {
		x = &khoanGom{khoaKhoan: k, ten: ten, trangThai: DaChot}
		g.thu[k] = x
	}
	return x
}

func (x *khoanGom) them(tien *int64, trangThai string) {
	x.trangThai = kemHon(x.trangThai, trangThai)
	if tien == nil {
		return
	}
	if x.tien == nil {
		x.tien = new(int64)
	}
	*x.tien += *tien
}

func (g gomKy) ngay(d DayProfit) {
	for _, l := range d.Lines {
		switch l.Code {
		case KhoanNguyenLieu, KhoanCong:
			g.cho(khoaKhoan{l.Code, 0}, "").them(l.AmountVnd, l.Status)
		case KhoanThuong:
			// Không ngày nào có thưởng thì không có dòng.
			if l.AmountVnd != nil && *l.AmountVnd > 0 {
				g.cho(khoaKhoan{l.Code, 0}, "").them(l.AmountVnd, l.Status)
			}
		}
		if l.Code == KhoanCong && len(l.MissingNames) > 0 {
			g.thieu[khoaThieu{l.Code, ""}]++
			continue
		}
		for _, ten := range l.MissingNames {
			g.thieu[khoaThieu{l.Code, ten}]++
		}
	}
	for _, x := range d.thang {
		tt := DaChot
		switch x.Status {
		case khoanchi.TamThangCu:
			tt = TamTinh
		case khoanchi.ChuaCoSo:
			tt = ConThieu
		}
		g.cho(khoaKhoan{KhoanThang, x.CategoryID}, x.Name).them(x.Day, tt)
	}
	for _, x := range d.Other {
		g.cho(khoaKhoan{KhoanKhac, x.CategoryID}, x.CategoryName).them(&x.AmountVnd, DaChot)
	}
}

// xep theo thứ tự khoản của một ngày; trong một khoản thì loại tốn nhất trước, loại chưa có số sau cùng.
func (g gomKy) xep() []*khoanGom {
	thuTu := map[string]int{KhoanNguyenLieu: 0, KhoanCong: 1, KhoanThang: 2, KhoanKhac: 3, KhoanThuong: 4}
	out := make([]*khoanGom, 0, len(g.thu))
	for _, x := range g.thu {
		out = append(out, x)
	}
	sort.Slice(out, func(i, j int) bool {
		a, b := out[i], out[j]
		if a.ma != b.ma {
			return thuTu[a.ma] < thuTu[b.ma]
		}
		if (a.tien == nil) != (b.tien == nil) {
			return a.tien != nil
		}
		if a.tien != nil && *a.tien != *b.tien {
			return *a.tien > *b.tien
		}
		return a.loai < b.loai
	})
	return out
}
