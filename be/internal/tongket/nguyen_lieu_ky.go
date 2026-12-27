package tongket

import (
	"cmp"
	"context"
	"fmt"
	"math/big"
	"slices"
	"strings"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// TKY-07 — khối Nguyên liệu của kỳ. Tiền dùng cộng từ từng ngày của lời lãi (ADR-186 điểm 3), không có phép tính thứ hai.

// ThuDungKy là một thứ của kỳ. Lượng là chuỗi thập phân đúng của sổ.
type ThuDungKy struct {
	SupplyItemID int64   `json:"supply_item_id"`
	Name         string  `json:"name"`
	PurchaseUnit *string `json:"purchase_unit"`
	UsedQuantity *string `json:"used_quantity"`
	CostVnd      *int64  `json:"cost_vnd"`
	// Phần của tiền nguyên liệu; các phần cộng lại đúng 100.
	CostPercent *int64 `json:"cost_percent"`
	// Số ngày lượng dùng là trung bình các ngày trước, số ngày thiếu giá, số ngày thiếu lượng.
	EstimatedDays     int64  `json:"estimated_days"`
	MissingPriceDays  int64  `json:"missing_price_days"`
	MissingUsageDays  int64  `json:"missing_usage_days"`
	PurchasedQuantity string `json:"purchased_quantity"`
	PurchasedVnd      int64  `json:"purchased_vnd"`
	// Mua trừ dùng trong kỳ, có thể âm; nil khi một trong hai còn thiếu số.
	DifferenceQuantity *string `json:"difference_quantity"`
}

// GiaDoiKy là một thứ có giá mua cuối kỳ khác giá đầu mốc so.
type GiaDoiKy struct {
	SupplyItemID         int64   `json:"supply_item_id"`
	Name                 string  `json:"name"`
	PurchaseUnit         *string `json:"purchase_unit"`
	PreviousUnitPriceVnd int64   `json:"previous_unit_price_vnd"`
	UnitPriceVnd         int64   `json:"unit_price_vnd"`
	ChangePercent        int64   `json:"change_percent"`
	// Tiền đã dùng trong kỳ trừ tiền của đúng lượng ấy theo giá cũ; nil khi kỳ này chưa tính được tiền dùng.
	ExtraCostVnd *int64 `json:"extra_cost_vnd"`
}

type NguyenLieuCuaKy struct {
	Period DauKy `json:"period"`
	// Đúng khoản supplies của lời lãi cùng kỳ; nil là chưa thứ nào tính được tiền.
	UsedVnd                *int64      `json:"used_vnd"`
	RevenuePercent         *int64      `json:"revenue_percent"`
	PreviousRevenuePercent *int64      `json:"previous_revenue_percent"`
	Items                  []ThuDungKy `json:"items"`
	// Ngày của giá đem ra so: hôm trước kỳ này, hay ngày đầu tiên có số nếu muộn hơn.
	PriceBaseDate string     `json:"price_base_date"`
	PriceChanges  []GiaDoiKy `json:"price_changes"`
	// Số thứ có cả giá cũ lẫn giá mới; 0 thì không nói được giá đổi hay không.
	PriceComparedItems int64 `json:"price_compared_items"`
	// Tổng tốn thêm của những thứ lên giá.
	PriceRiseCostVnd int64 `json:"price_rise_cost_vnd"`
	// Tên thứ có dùng trong kỳ mà tới cuối kỳ chưa có giá mua, và thứ có giá mà mốc so chưa có.
	NoPrice         []string `json:"no_price"`
	NoPreviousPrice []string `json:"no_previous_price"`
	// Khoản mua của mục theo dõi lượng mà chưa ghi là thứ nào: không nằm trong thứ nào ở items.
	UnassignedPurchasesVnd int64     `json:"unassigned_purchases_vnd"`
	ReadAt                 time.Time `json:"read_at"`
}

type giaMua struct{ tien, luong *big.Rat }

func (g giaMua) motDonVi() *big.Rat { return new(big.Rat).Quo(g.tien, g.luong) }

func (s *Service) DocNguyenLieuKy(ctx context.Context, nguoi int64, period, date string) (out NguyenLieuCuaKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docNguyenLieuKy(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docNguyenLieuKy(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out NguyenLieuCuaKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	d := ky.Dau
	out = NguyenLieuCuaKy{Period: d, Items: []ThuDungKy{}, PriceChanges: []GiaDoiKy{}, NoPrice: []string{}, NoPreviousPrice: []string{}, ReadAt: moc}
	ngay, err := DocLaiCacNgay(ctx, tx, d.From, d.To, d.FirstSaleDate)
	if err != nil {
		return out, err
	}
	if out.UsedVnd, out.RevenuePercent, err = khoanNguyenLieu(ngay); err != nil {
		return out, err
	}
	if d.PreviousComparable {
		cu, e := DocLaiCacNgay(ctx, tx, d.PreviousFrom, d.PreviousTo, d.FirstSaleDate)
		if e != nil {
			return out, e
		}
		if _, out.PreviousRevenuePercent, err = khoanNguyenLieu(cu); err != nil {
			return out, err
		}
	}
	gom, err := gomThuDung(ngay)
	if err != nil {
		return out, err
	}
	for _, x := range ngay {
		for _, m := range x.Supplies.Unassigned {
			out.UnassignedPurchasesVnd += m.AmountVnd
		}
	}
	if out.PriceBaseDate, err = mocGiaCu(d); err != nil {
		return out, err
	}
	repo := newRepository(tx)
	giaNay, err := repo.docGiaMuaGan(ctx, d.To)
	if err != nil {
		return out, err
	}
	giaCu, err := repo.docGiaMuaGan(ctx, out.PriceBaseDate)
	if err != nil {
		return out, err
	}
	return out, out.xep(gom, giaNay, giaCu)
}

// coTienNguyenLieu: ngày ấy có ít nhất một thứ tính được tiền dùng.
func coTienNguyenLieu(d DayProfit) bool {
	return slices.ContainsFunc(d.Supplies.Items, func(x NguyenLieuNgay) bool { return x.CostVnd != nil })
}

// khoanNguyenLieu trả nil khi không ngày nào có thứ nào tính được tiền: sổ trống không phải là dùng hết 0 đồng. Có thì lấy khoản supplies của lãi kỳ, để số ở khối này và khối Nhìn chung không thể khác nhau.
func khoanNguyenLieu(ngay []DayProfit) (tien, phanTram *int64, err error) {
	if !slices.ContainsFunc(ngay, coTienNguyenLieu) {
		return nil, nil, nil
	}
	lai, err := GopLai(ngay)
	if err != nil || lai == nil {
		return nil, nil, err
	}
	for _, x := range lai.Items {
		if x.Code == KhoanNguyenLieu {
			return x.AmountVnd, x.RevenuePercent, nil
		}
	}
	return nil, nil, nil
}

// mocGiaCu là hôm trước kỳ này; quán mở máy giữa kỳ thì so với ngày đầu tiên có số.
func mocGiaCu(d DauKy) (string, error) {
	tu, err := time.Parse(time.DateOnly, d.From)
	if err != nil {
		return "", err
	}
	moc := tu.AddDate(0, 0, -1).Format(time.DateOnly)
	if d.FirstSaleDate != nil && *d.FirstSaleDate <= d.To {
		moc = max(moc, *d.FirstSaleDate)
	}
	return moc, nil
}

// thuGom giữ số chưa làm tròn của một thứ trong kỳ.
type thuGom struct {
	ThuDungKy
	dung, mua, dungCoTien *big.Rat
	thieuLuongMua         bool
}

func gomThuDung(ngay []DayProfit) (map[int64]*thuGom, error) {
	out := map[int64]*thuGom{}
	for _, d := range ngay {
		for _, x := range d.Supplies.Items {
			g := out[x.SupplyItemID]
			if g == nil {
				g = &thuGom{ThuDungKy: ThuDungKy{SupplyItemID: x.SupplyItemID, Name: x.Name, PurchaseUnit: x.PurchaseUnit}, mua: new(big.Rat), dungCoTien: new(big.Rat)}
				out[x.SupplyItemID] = g
			}
			g.PurchasedVnd += x.PurchasedVnd
			if x.PurchasedQuantity != nil {
				q, err := soThuc(*x.PurchasedQuantity)
				if err != nil {
					return nil, err
				}
				g.mua.Add(g.mua, q)
			} else if x.PurchasedVnd > 0 {
				g.thieuLuongMua = true
			}
			if x.UsedQuantity != nil {
				q, err := soThuc(*x.UsedQuantity)
				if err != nil {
					return nil, err
				}
				if g.dung == nil {
					g.dung = new(big.Rat)
				}
				g.dung.Add(g.dung, q)
				if x.CostVnd != nil {
					g.dungCoTien.Add(g.dungCoTien, q)
				}
			}
			if x.CostVnd != nil {
				if g.CostVnd == nil {
					g.CostVnd = new(int64)
				}
				*g.CostVnd += *x.CostVnd
			}
			if x.UsedSource != nil && *x.UsedSource == DuTinh {
				g.EstimatedDays++
			}
			if x.Missing != nil && *x.Missing == ThieuGia {
				g.MissingPriceDays++
			}
			if x.Missing != nil && *x.Missing == ThieuLuong {
				g.MissingUsageDays++
			}
		}
	}
	return out, nil
}

func (out *NguyenLieuCuaKy) xep(gom map[int64]*thuGom, giaNay, giaCu map[int64]giaMua) error {
	ds := make([]*thuGom, 0, len(gom))
	for _, g := range gom {
		ds = append(ds, g)
	}
	slices.SortFunc(ds, func(a, b *thuGom) int {
		if (a.CostVnd == nil) != (b.CostVnd == nil) {
			if a.CostVnd == nil {
				return 1
			}
			return -1
		}
		if a.CostVnd != nil && *a.CostVnd != *b.CostVnd {
			return cmp.Compare(*b.CostVnd, *a.CostVnd)
		}
		return strings.Compare(a.Name, b.Name)
	})
	var coTien []int
	var phan []int64
	for i, g := range ds {
		g.PurchasedQuantity = chuSo(g.mua)
		if g.dung != nil {
			dung := chuSo(g.dung)
			g.UsedQuantity = &dung
			if !g.thieuLuongMua && g.MissingUsageDays == 0 {
				du := chuSo(new(big.Rat).Sub(g.mua, g.dung))
				g.DifferenceQuantity = &du
			}
		}
		if g.CostVnd != nil {
			coTien, phan = append(coTien, i), append(phan, *g.CostVnd)
		}
		if err := out.soGia(g, giaNay, giaCu); err != nil {
			return err
		}
	}
	if out.UsedVnd != nil && *out.UsedVnd > 0 {
		pts := phanTramDu100(phan, *out.UsedVnd)
		for k, i := range coTien {
			ds[i].CostPercent = &pts[k]
		}
	}
	for _, g := range ds {
		out.Items = append(out.Items, g.ThuDungKy)
	}
	// Lên giá trước, rồi tới xuống giá; mỗi bên đổi nhiều đứng trước.
	slices.SortStableFunc(out.PriceChanges, func(a, b GiaDoiKy) int {
		if (a.ChangePercent > 0) != (b.ChangePercent > 0) {
			return cmp.Compare(b.ChangePercent, a.ChangePercent)
		}
		return cmp.Compare(max(b.ChangePercent, -b.ChangePercent), max(a.ChangePercent, -a.ChangePercent))
	})
	return nil
}

// soGia so giá cuối kỳ với giá ở mốc; đổi chưa tới nửa phần trăm thì coi như giữ giá.
func (out *NguyenLieuCuaKy) soGia(g *thuGom, giaNay, giaCu map[int64]giaMua) error {
	nay, coNay := giaNay[g.SupplyItemID]
	cu, coCu := giaCu[g.SupplyItemID]
	switch {
	case !coNay && (g.dung != nil && g.dung.Sign() > 0 || g.mua.Sign() > 0 || g.PurchasedVnd > 0):
		out.NoPrice = append(out.NoPrice, g.Name)
	case coNay && !coCu:
		out.NoPreviousPrice = append(out.NoPreviousPrice, g.Name)
	}
	if !coNay || !coCu || cu.tien.Sign() <= 0 {
		return nil
	}
	out.PriceComparedItems++
	a, b := cu.motDonVi(), nay.motDonVi()
	giaA, giaB, p, tienCu := lamTronXa(a), lamTronXa(b), phanTramDoi(b, a), lamTronXa(new(big.Rat).Mul(g.dungCoTien, a))
	if giaA == nil || giaB == nil || p == nil || tienCu == nil {
		return fmt.Errorf("giá mua của thứ %d vượt giới hạn int64", g.SupplyItemID)
	}
	if *p == 0 {
		return nil
	}
	x := GiaDoiKy{SupplyItemID: g.SupplyItemID, Name: g.Name, PurchaseUnit: g.PurchaseUnit, PreviousUnitPriceVnd: *giaA, UnitPriceVnd: *giaB, ChangePercent: *p}
	if g.CostVnd != nil {
		them := *g.CostVnd - *tienCu
		x.ExtraCostVnd = &them
		if *p > 0 && them > 0 {
			out.PriceRiseCostVnd += them
		}
	}
	out.PriceChanges = append(out.PriceChanges, x)
	return nil
}

// chuSo viết đúng số thập phân của sổ, bỏ số 0 thừa.
func chuSo(x *big.Rat) string {
	s := x.FloatString(3)
	return strings.TrimRight(strings.TrimRight(s, "0"), ".")
}
