package tongket

import (
	"context"
	"sort"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// ChuanBiNgayMai là gợi ý, chủ quán quyết: tính lúc đọc, không cất, không đụng sổ nguyên liệu (TQ3-10, I-025).
type ChuanBiNgayMai struct {
	SaleDate    string         `json:"sale_date"`
	SampleDates []string       `json:"sample_dates"`
	DaysCounted int64          `json:"days_counted"`
	Components  []ThanhPhanMai `json:"components"`
	Items       []MonMai       `json:"items"`
	Combos      []ComboMai     `json:"combos"`
	ReadAt      time.Time      `json:"read_at"`
}

type ThanhPhanMai struct {
	MenuComponentID int64  `json:"menu_component_id"`
	Name            string `json:"name"`
	AverageQuantity *int64 `json:"average_quantity"`
}

type MonMai struct {
	MenuItemID      int64  `json:"menu_item_id"`
	Name            string `json:"name"`
	IsPortion       bool   `json:"is_portion"`
	AverageQuantity *int64 `json:"average_quantity"`
}

type ComboMai struct {
	MenuComboID     int64  `json:"menu_combo_id"`
	Name            string `json:"name"`
	AverageQuantity *int64 `json:"average_quantity"`
}

// dangBan là một dòng menu đang bán: loai là item, combo hay component.
type dangBan struct {
	loai      string
	id        int64
	ten       string
	isPortion bool
}

func (s *Service) DocNgayMai(ctx context.Context, nguoi int64) (out ChuanBiNgayMai, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		repo := newRepository(tx)
		homNay, e := repo.ngay(ctx, moc)
		if e != nil {
			return e
		}
		out, e = repo.chuanBiNgayMai(ctx, homNay)
		out.ReadAt = moc
		return e
	})
	return out, err
}

// chuanBiNgayMai lấy bốn ngày cùng thứ trước ngày mai (ADR-165 điểm 1), đếm từng ngày bằng chính docKhoang của tổng
// kết kỳ, và chỉ chia cho ngày có hoá đơn (ADR-175 Sửa đổi 2026-12-24, TQ3-10).
func (r repository) chuanBiNgayMai(ctx context.Context, homNay string) (out ChuanBiNgayMai, err error) {
	today, err := time.Parse(time.DateOnly, homNay)
	if err != nil {
		return out, err
	}
	mai := today.AddDate(0, 0, 1)
	out = ChuanBiNgayMai{SaleDate: mai.Format(time.DateOnly), Components: []ThanhPhanMai{}, Items: []MonMai{}, Combos: []ComboMai{}}
	type khoa struct {
		loai string
		id   int64
	}
	tong := map[khoa]int64{}
	for _, lui := range []int{28, 21, 14, 7} {
		ngay := mai.AddDate(0, 0, -lui).Format(time.DateOnly)
		out.SampleDates = append(out.SampleDates, ngay)
		so, e := r.docKhoang(ctx, ngay, ngay)
		if e != nil {
			return out, e
		}
		if so.OrderCount == 0 {
			continue
		}
		out.DaysCounted++
		for _, x := range so.SoldComponents {
			tong[khoa{"component", x.MenuComponentID}] += x.Quantity
		}
		for _, x := range so.BestSellers.Items {
			tong[khoa{"item", x.MenuItemID}] += x.Quantity
		}
		for _, x := range so.BestSellers.Combos {
			tong[khoa{"combo", x.MenuComboID}] += x.Quantity
		}
	}
	dong, err := r.docDangBan(ctx)
	if err != nil {
		return out, err
	}
	// Bán nhiều trước; bằng nhau giữ thứ tự id của câu đọc.
	sort.SliceStable(dong, func(i, j int) bool {
		return tong[khoa{dong[i].loai, dong[i].id}] > tong[khoa{dong[j].loai, dong[j].id}]
	})
	for _, d := range dong {
		tb := trungBinhNguyen(tong[khoa{d.loai, d.id}], out.DaysCounted)
		switch d.loai {
		case "component":
			out.Components = append(out.Components, ThanhPhanMai{d.id, d.ten, tb})
		case "item":
			out.Items = append(out.Items, MonMai{d.id, d.ten, d.isPortion, tb})
		case "combo":
			out.Combos = append(out.Combos, ComboMai{d.id, d.ten, tb})
		}
	}
	return out, nil
}

// trungBinhNguyen làm tròn về số nguyên gần nhất, nửa xa 0, tính trên tổng (tổng không âm); không ngày nào thì nil.
func trungBinhNguyen(tong, ngay int64) *int64 {
	if ngay == 0 {
		return nil
	}
	tb := tong / ngay
	if 2*(tong%ngay) >= ngay {
		tb++
	}
	return &tb
}
