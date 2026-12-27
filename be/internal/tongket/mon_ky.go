package tongket

import (
	"context"
	"fmt"
	"slices"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhipngay"
	"github.com/jackc/pgx/v5"
)

// TKY-05 — khối Món khách thích của kỳ dài (ADR-186 điểm 4, 6, 8). Số bán lấy nguyên từ best_sellers của cùng khoảng, chỉ đọc.

// MocMonDoi là số phần trăm mỗi ngày bán để một món vào danh sách lên hay xuống (ADR-186 điểm 6).
const MocMonDoi = 8

// Trạng thái so sánh của một món; chỉ up, down, flat có change_percent.
const (
	MonLen      = "up"
	MonXuong    = "down"
	MonDeu      = "flat"
	MonMoi      = "new"
	MonNgung    = "stopped"
	MonChuaBan  = "not_sold_before"
	MonChuaBiet = "no_base"
)

// NenMon là khoảng đem ra so: kỳ trước, riêng kỳ năm là ba tháng đầu của chính năm ấy.
type NenMon struct {
	From       string `json:"from"`
	To         string `json:"to"`
	SaleDays   int64  `json:"sale_days"`
	Comparable bool   `json:"comparable"`
}

// NhipMon là khoảng của kỳ này dùng cho số mỗi ngày và lên xuống. Hôm nay chưa hết giờ bán thì đứng ngoài: nửa buổi đem so với cả ngày thì món nào
// cũng thành đang xuống. SaleDays 0 là kỳ chưa có ngày nào bán xong, lúc ấy To đứng trước ngày đầu kỳ.
type NhipMon struct {
	To       string `json:"to"`
	SaleDays int64  `json:"sale_days"`
}

type MonTrongKy struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Quantity int64  `json:"quantity"`
	// Chuỗi một số lẻ trên các ngày của Pace, null khi khoảng ấy không có ngày bán.
	PerSaleDay     *string `json:"per_sale_day"`
	BasePerSaleDay *string `json:"base_per_sale_day"`
	ChangePercent  *int64  `json:"change_percent"`
	Movement       string  `json:"movement"`
}

type DauHieuMon struct {
	Kind           string `json:"kind"`
	ID             int64  `json:"id"`
	Name           string `json:"name"`
	SavedAccounts  int64  `json:"saved_accounts"`
	Sessions       int64  `json:"sessions"`
	Reordered      int64  `json:"reordered_sessions"`
	ReorderPercent *int64 `json:"reorder_percent"`
}

type MonCuaKy struct {
	Period DauKy `json:"period"`
	// Mốc phần trăm của up và down, để màn viết câu mà không giữ ngưỡng (ADR-186 điểm 7).
	MovementPercent int64        `json:"movement_percent"`
	Base            NenMon       `json:"base"`
	Pace            NhipMon      `json:"pace"`
	Combos          []MonTrongKy `json:"combos"`
	Items           []MonTrongKy `json:"items"`
	Likes           []DauHieuMon `json:"likes"`
	ReadAt          time.Time    `json:"read_at"`
}

type mocMon struct{ ten, them, ngung string }
type khoaMon struct {
	loai string
	id   int64
}

func (s *Service) DocMonKy(ctx context.Context, nguoi int64, period, date string) (out MonCuaKy, err error) {
	if err = KiemKy(period, date); err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e == nil {
			out, e = docMonKy(ctx, tx, moc, period, date)
		}
		return e
	})
	return out, err
}

func docMonKy(ctx context.Context, tx pgx.Tx, moc time.Time, period, date string) (out MonCuaKy, err error) {
	ky, err := DocDauKy(ctx, tx, moc, period, date)
	if err != nil {
		return out, err
	}
	repo := newRepository(tx)
	out.ReadAt, out.Period, out.Base, out.MovementPercent = moc, ky.Dau, NenMon{}, MocMonDoi
	nay, err := repo.docKhoang(ctx, ky.Dau.From, ky.Dau.To)
	if err != nil {
		return out, err
	}
	if out.Pace, err = nhipMon(ky, nhipngay.HetGioBan(moc)); err != nil {
		return out, err
	}
	if out.Base, err = nenMon(ky, out.Pace); err != nil {
		return out, err
	}
	xong := nay
	if out.Pace.To != ky.Dau.To {
		xong = KySo{}
		if out.Pace.SaleDays > 0 {
			if xong, err = repo.docKhoang(ctx, ky.Dau.From, out.Pace.To); err != nil {
				return out, err
			}
		}
	}
	var cu KySo
	if out.Base.Comparable {
		if cu, err = repo.docKhoang(ctx, out.Base.From, out.Base.To); err != nil {
			return out, err
		}
	}
	ds, err := repo.docMonMoc(ctx)
	if err != nil {
		return out, err
	}
	out.Combos = soMon(out, ds, "combo", demSuat(nay), demSuat(xong), demSuat(cu))
	out.Items = soMon(out, ds, "item", demMon(nay), demMon(xong), demMon(cu))
	if out.Likes, err = repo.docMonDauHieu(ctx, ky.Dau.From, ky.Dau.To); err != nil {
		return out, err
	}
	for i := range out.Likes {
		x := &out.Likes[i]
		x.Name, x.ReorderPercent = ds[khoaMon{x.Kind, x.ID}].ten, ChiaTron(x.Reordered*100, x.Sessions)
	}
	return out, nil
}

func nhipMon(ky KyDai, hetGio bool) (NhipMon, error) {
	out := NhipMon{To: ky.Dau.To}
	if ky.Dau.To == ky.Dau.Today && !hetGio {
		d, err := time.Parse(time.DateOnly, ky.Dau.To)
		if err != nil {
			return out, err
		}
		out.To = d.AddDate(0, 0, -1).Format(time.DateOnly)
	}
	for _, x := range ky.Nay {
		if x.SaleDate <= out.To && x.OrderCount > 0 {
			out.SaleDays++
		}
	}
	return out, nil
}

// nenMon chọn khoảng để so. Hôm nay đứng ngoài thì khoảng so cũng bỏ ngày tương ứng: sáng thứ Bảy đem năm ngày thường so với sáu ngày có thứ Bảy đông là
// kết luận sai. Kỳ năm so với quý đầu của năm, chỉ khi quý ấy đã qua và máy có số từ đầu năm.
func nenMon(ky KyDai, nhip NhipMon) (NenMon, error) {
	d := ky.Dau
	if d.Code != "year" {
		out := NenMon{From: d.PreviousFrom, To: d.PreviousTo, SaleDays: d.PreviousSaleDays, Comparable: d.PreviousComparable}
		n, err := soNgay(d.From, nhip.To)
		if err != nil || nhip.To == d.To || n < 1 || n >= len(ky.Truoc) {
			return out, err
		}
		cat := ky.Truoc[:n]
		out.To, out.SaleDays = cat[n-1].SaleDate, soNgayBan(cat)
		out.Comparable = out.Comparable && out.SaleDays > 0
		return out, nil
	}
	out := NenMon{From: d.From, To: d.From[:5] + "03-31"}
	for _, x := range ky.Nay {
		if x.SaleDate <= out.To && x.OrderCount > 0 {
			out.SaleDays++
		}
	}
	out.Comparable = d.To > out.To && out.SaleDays > 0 && d.FirstSaleDate != nil && *d.FirstSaleDate <= out.From
	return out, nil
}

func demMon(k KySo) map[int64]int64 {
	out := map[int64]int64{}
	for _, m := range k.BestSellers.Items {
		out[m.MenuItemID] = m.Quantity
	}
	return out
}

func demSuat(k KySo) map[int64]int64 {
	out := map[int64]int64{}
	for _, m := range k.BestSellers.Combos {
		out[m.MenuComboID] = m.Quantity
	}
	return out
}

// soMon lập danh sách món bán ở kỳ này hoặc ở khoảng so; xong là số bán của các ngày đã bán xong, nhiều nhất trước, bằng nhau thì theo mã như best_sellers.
func soMon(ky MonCuaKy, ds map[khoaMon]mocMon, loai string, nay, xong, cu map[int64]int64) []MonTrongKy {
	out := []MonTrongKy{}
	for k, m := range ds {
		if k.loai != loai || nay[k.id] == 0 && cu[k.id] == 0 {
			continue
		}
		x := MonTrongKy{ID: k.id, Name: m.ten, Quantity: nay[k.id], PerSaleDay: motLe(xong[k.id], ky.Pace.SaleDays)}
		if ky.Base.Comparable {
			x.BasePerSaleDay = motLe(cu[k.id], ky.Base.SaleDays)
		}
		x.Movement, x.ChangePercent = huongMon(ky, m, xong[k.id], cu[k.id])
		out = append(out, x)
	}
	slices.SortFunc(out, func(a, b MonTrongKy) int {
		switch {
		case a.Quantity != b.Quantity && a.Quantity > b.Quantity, a.Quantity == b.Quantity && a.ID < b.ID:
			return -1
		}
		return 1
	})
	return out
}

// huongMon nói món mới thêm hay đã ngừng thay vì ra phần trăm: một trong hai khoảng chỉ có món ấy vài ngày thì số mỗi ngày không so được.
func huongMon(ky MonCuaKy, m mocMon, nay, cu int64) (string, *int64) {
	switch {
	case m.ngung != "" && m.ngung <= ky.Period.To:
		return MonNgung, nil
	case !ky.Base.Comparable || ky.Pace.SaleDays == 0:
		return MonChuaBiet, nil
	case m.them > ky.Base.From:
		return MonMoi, nil
	case cu == 0:
		return MonChuaBan, nil
	}
	p := PhanTramDoi(nay, ky.Pace.SaleDays, cu, ky.Base.SaleDays)
	switch {
	case p == nil:
		return MonChuaBiet, nil
	case *p >= MocMonDoi:
		return MonLen, p
	case *p <= -MocMonDoi:
		return MonXuong, p
	}
	return MonDeu, p
}

// motLe là số mỗi ngày bán, một số lẻ, nửa thì làm tròn lên.
func motLe(so, ngay int64) *string {
	n := ChiaTron(so*10, ngay)
	if n == nil {
		return nil
	}
	s := fmt.Sprintf("%d.%d", *n/10, *n%10)
	return &s
}
