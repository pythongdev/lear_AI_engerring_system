package tongket

import (
	"context"
	"fmt"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/ket"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nguyenlieu"
	"github.com/jackc/pgx/v5"
)

type Ky struct {
	From         string `json:"from"`
	To           string `json:"to"`
	PreviousFrom string `json:"previous_from"`
	PreviousTo   string `json:"previous_to"`
	Days         int    `json:"days"`
}

type KyRevenue struct {
	TableSessionVnd int64 `json:"table_session_vnd"`
	StandaloneVnd   int64 `json:"standalone_vnd"`
	RefundsVnd      int64 `json:"refunds_vnd"`
	TotalVnd        int64 `json:"total_vnd"`
}

type KenhDoanhThu struct {
	GroupCode  string `json:"group_code"`
	TotalVnd   int64  `json:"total_vnd"`
	OrderCount int64  `json:"order_count"`
}

// ThanhPhanBan là số cái bếp đã làm ra cho các đơn đã bán, theo thành phần đã chụp (TQ3-09).
type ThanhPhanBan struct {
	MenuComponentID int64  `json:"menu_component_id"`
	Name            string `json:"name"`
	Quantity        int64  `json:"quantity"`
}

// MonKy thêm cờ suất vào Item; cửa một ngày giữ nguyên hình Item (TQ3-09).
type MonKy struct {
	Item
	IsPortion bool `json:"is_portion"`
}

type BanChayKy struct {
	Items  []MonKy `json:"items"`
	Combos []Combo `json:"combos"`
}

type NguoiKy struct {
	PersonID      int64  `json:"person_id"`
	DisplayName   string `json:"display_name"`
	Worked        bool   `json:"worked"`
	WorkDays      int64  `json:"work_days"`
	CounterOrders int64  `json:"counter_orders"`
	Deliveries    int64  `json:"deliveries"`
	Cancellations int64  `json:"cancellations"`
	Refunds       int64  `json:"refunds"`
}

type KySo struct {
	Revenue              KyRevenue      `json:"revenue"`
	OrderCount           int64          `json:"order_count"`
	ByChannel            []KenhDoanhThu `json:"by_channel"`
	SoldComponents       []ThanhPhanBan `json:"sold_components"`
	BestSellers          BanChayKy      `json:"best_sellers"`
	Staff                []NguoiKy      `json:"staff"`
	People               int64          `json:"people"`
	WorkDays             int64          `json:"work_days"`
	RevenuePerWorkDayVnd *int64         `json:"revenue_per_work_day_vnd"`
	OrdersPerPerson      *string        `json:"orders_per_person"`
}

type KyTongKet struct {
	Code string `json:"code"`
	Ky
}

type PeriodSummary struct {
	Period            KyTongKet `json:"period"`
	Current           KySo      `json:"current"`
	Previous          KySo      `json:"previous"`
	UnreconciledDates []string  `json:"unreconciled_dates"`
	// Ngày đóng mà không đếm két: không nằm trong UnreconciledDates, và không được gọi là đã đối soát.
	UncountedDates []string       `json:"uncounted_dates"`
	Supply         []NguyenLieuKy `json:"supply"`
	PurchaseTotal  TongMua        `json:"purchase_total"`
	Proposals      []DeXuat       `json:"proposals"`
	StaffingDays   []NgayNguoiLam `json:"staffing_days"`
}

func kiemPeriod(period string) error {
	switch period {
	case "day", "week", "month":
		return nil
	default:
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "period"}
	}
}

// khoangKy tính trên ngày lịch, không phụ thuộc múi giờ của máy chạy Go (ADR-149 điểm 2).
func khoangKy(period, homNay string) (Ky, error) {
	if err := kiemPeriod(period); err != nil {
		return Ky{}, err
	}
	today, err := time.Parse(time.DateOnly, homNay)
	if err != nil || today.Year() < 1 || today.Format(time.DateOnly) != homNay {
		return Ky{}, fmt.Errorf("ngày bán hiện tại không hợp lệ: %q", homNay)
	}
	from := today
	previousFrom := today.AddDate(0, 0, -1)
	days := 1
	switch period {
	case "week":
		days = (int(today.Weekday())+6)%7 + 1
		from = today.AddDate(0, 0, 1-days)
		previousFrom = from.AddDate(0, 0, -7)
	case "month":
		days = today.Day()
		from = today.AddDate(0, 0, 1-days)
		previousFrom = from.AddDate(0, -1, 0)
	}
	previousTo := previousFrom.AddDate(0, 0, days-1)
	if period == "month" && !previousTo.Before(from) {
		previousTo = from.AddDate(0, 0, -1)
	}
	return Ky{
		From: from.Format(time.DateOnly), To: homNay,
		PreviousFrom: previousFrom.Format(time.DateOnly), PreviousTo: previousTo.Format(time.DateOnly), Days: days,
	}, nil
}

// dauNhac là ngày sớm nhất được nhắc chưa đối soát hay chưa đặt số người: trước ngày đầu có hoá đơn thì quán chưa dùng máy; chưa bán lần nào thì chỉ nhắc hôm nay
// (ADR-186 điểm 3; TKY-17).
func dauNhac(dauCoSo *string, homNay string) string {
	if dauCoSo == nil {
		return homNay
	}
	return min(*dauCoSo, homNay)
}

func (s *Service) DocKy(ctx context.Context, nguoi int64, period string) (out PeriodSummary, err error) {
	if err = kiemPeriod(period); err != nil {
		return out, err
	}
	var soNguyenLieu []SoNguyenLieuKy
	var ngayNguoiLam []NgayNguoiLam
	var tuNgay string
	err = docChuQuan(ctx, s.pool, nguoi, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		repo := newRepository(tx)
		homNay, e := repo.ngay(ctx, moc)
		if e != nil {
			return e
		}
		ky, e := khoangKy(period, homNay)
		if e != nil {
			return e
		}
		out.Period = KyTongKet{Code: period, Ky: ky}
		dau, e := repo.docNgayDauCoSo(ctx)
		if e != nil {
			return e
		}
		tuNgay = dauNhac(dau, homNay)
		out.Current, e = repo.docKhoang(ctx, ky.From, ky.To)
		if e != nil {
			return e
		}
		out.Previous, e = repo.docKhoang(ctx, ky.PreviousFrom, ky.PreviousTo)
		if e != nil {
			return e
		}
		soNguyenLieu, e = repo.docSoNguyenLieuKy(ctx, ky.From, ky.To)
		if e != nil {
			return e
		}
		ngayNguoiLam, e = repo.docNgayNguoiLam(ctx, max(ky.From, tuNgay), ky.To)
		return e
	})
	if err != nil {
		return out, err
	}
	// Nhả kết nối trước khi gọi nguyenlieu và ket; pool một slot vẫn đọc được.
	thu, err := nguyenlieu.NewService(s.pool).Doc(ctx, nguoi)
	if err != nil {
		return out, err
	}
	theoID := make(map[int64]nguyenlieu.Thu, len(thu))
	for _, item := range thu {
		theoID[item.ID] = item
	}
	out.Supply = make([]NguyenLieuKy, 0, len(soNguyenLieu))
	for _, so := range soNguyenLieu {
		item, ok := theoID[so.SupplyItemID]
		if !ok {
			return out, fmt.Errorf("thiếu số nguyên liệu %d", so.SupplyItemID)
		}
		qty, cost, e := goiYMua(item.Balance, item.UsageEstimate.UsedInWindow, item.UsageEstimate.UsageDays, item.TargetDays, so.UnitPriceVnd)
		if e != nil {
			return out, e
		}
		out.Supply = append(out.Supply, NguyenLieuKy{
			SupplyItemID: so.SupplyItemID, Name: so.Name, PurchaseUnit: item.PurchaseUnit,
			PurchasedInPeriod: so.Purchased, UsedInPeriod: so.Used,
			Balance: item.Balance, CheckReminder: item.CheckReminder, UsageEstimate: item.UsageEstimate,
			TargetDays: item.TargetDays, TargetDaysIsDefault: item.TargetDaysIsDefault,
			SuggestedQuantity: qty, UnitPriceVnd: so.UnitPriceVnd, EstimatedCostVnd: cost,
		})
	}
	if out.PurchaseTotal, err = tongMua(out.Supply); err != nil {
		return out, err
	}
	out.UnreconciledDates, out.UncountedDates = []string{}, []string{}
	from, err := time.Parse(time.DateOnly, out.Period.From)
	if err != nil {
		return out, err
	}
	ketSvc := ket.NewService(s.pool)
	for i := 0; i < out.Period.Days; i++ {
		ngay := from.AddDate(0, 0, i).Format(time.DateOnly)
		if ngay < tuNgay {
			continue
		}
		state, e := ketSvc.DocTrangThaiNgay(ctx, ngay)
		if e != nil {
			return out, e
		}
		if !state.DaDong() {
			out.UnreconciledDates = append(out.UnreconciledDates, ngay)
		} else if *state.Status == ket.KhongDem {
			out.UncountedDates = append(out.UncountedDates, ngay)
		}
	}
	// Cùng slice với R4 · R5 (ADR-149 Sửa đổi 2026-12-04); repository luôn trả mảng không nil.
	out.StaffingDays = ngayNguoiLam
	out.Proposals, err = deXuat(out.Period, out.Current, out.Previous, out.Supply, ngayNguoiLam, out.UnreconciledDates)
	return out, err
}
