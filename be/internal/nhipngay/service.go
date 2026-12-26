// Package nhipngay giữ cửa đọc Nhịp ngày cho chủ quán (QLN-07, ADR-165): số đơn trung bình mỗi nửa giờ của bốn
// ngày cùng thứ gần nhất, chỉ chia cho ngày có bán, kèm khoảng Đông nhất và Vắng từ.
package nhipngay

import (
	"context"
	"fmt"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	shopLoc  = time.FixedZone("Asia/Ho_Chi_Minh", 7*3600)
	oGioDau  = [10]string{"06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30"}
	oGioCuoi = [10]string{"06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00"}
)

type O struct {
	Start         string  `json:"start"`
	OrderCount    int64   `json:"order_count"`
	AverageOrders *string `json:"average_orders"`
	DayOrders     *int64  `json:"day_orders"`
}

type NhipNgay struct {
	SaleDate    string   `json:"sale_date"`
	SampleDates []string `json:"sample_dates"`
	DaysCounted int64    `json:"days_counted"`
	Slots       []O      `json:"slots"`
	PeakFrom    *string  `json:"peak_from"`
	PeakTo      *string  `json:"peak_to"`
	QuietFrom   *string  `json:"quiet_from"`
	// Của chính sale_date; null khi ngày chưa hết giờ bán (ADR-165 Sửa đổi 2026-12-24 điểm 3).
	DayPeakFrom  *string   `json:"day_peak_from"`
	DayPeakTo    *string   `json:"day_peak_to"`
	DayQuietFrom *string   `json:"day_quiet_from"`
	ReadAt       time.Time `json:"read_at"`
}

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

// ngay đọc sale_date tuỳ chọn: rỗng là hôm nay theo lịch Việt Nam (nil), khác rỗng phải là ngày YYYY-MM-DD.
func ngay(raw string) (*time.Time, error) {
	if raw == "" {
		return nil, nil
	}
	d, err := time.Parse("2006-01-02", raw)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != raw {
		return nil, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "sale_date"}
	}
	return &d, nil
}

// Doc đọc nhịp ngày của một ngày bán (hoặc hôm nay nếu saleDate rỗng). Kiểm hình sale_date trước quyền.
func (s *Service) Doc(ctx context.Context, personID int64, saleDate string) (out NhipNgay, err error) {
	date, err := ngay(saleDate)
	if err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, personID, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		luc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		luc = luc.In(shopLoc)
		d := time.Date(luc.Year(), luc.Month(), luc.Day(), 0, 0, 0, 0, time.UTC)
		if date != nil {
			d = *date
		}
		rows, e := r.doc(ctx, d.Format("2006-01-02"))
		if e != nil {
			return e
		}
		chinhNgay, e := r.docChinhNgay(ctx, d.Format("2006-01-02"))
		if e != nil {
			return e
		}
		out = tinhNhipNgay(d, rows, luc)
		out.themChinhNgay(d, chinhNgay)
		return nil
	})
	return
}

func tinhNhipNgay(d time.Time, rows []oDem, readAt time.Time) NhipNgay {
	sampleDates := make([]string, 0, 4)
	for _, lui := range []int{28, 21, 14, 7} {
		sampleDates = append(sampleDates, d.AddDate(0, 0, -lui).Format("2006-01-02"))
	}

	var tong [10]int64
	ngayCoBan := make(map[string]struct{}, 4)
	for _, row := range rows {
		if row.OGio < 0 || row.OGio >= 10 || row.SoDon <= 0 {
			continue
		}
		tong[row.OGio] += row.SoDon
		ngayCoBan[row.Ngay] = struct{}{}
	}
	daysCounted := int64(len(ngayCoBan))

	slots := make([]O, 10)
	for i := 0; i < 10; i++ {
		var avg *string
		if daysCounted > 0 {
			tenths := (10*tong[i] + daysCounted/2) / daysCounted
			s := fmt.Sprintf("%d.%d", tenths/10, tenths%10)
			avg = &s
		}
		slots[i] = O{
			Start:         oGioDau[i],
			OrderCount:    tong[i],
			AverageOrders: avg,
		}
	}

	peakFrom, peakTo, quietFrom := KhoangDong(tong)
	return NhipNgay{
		SaleDate:    d.Format("2006-01-02"),
		SampleDates: sampleDates,
		DaysCounted: daysCounted,
		Slots:       slots,
		PeakFrom:    peakFrom,
		PeakTo:      peakTo,
		QuietFrom:   quietFrom,
		ReadAt:      readAt,
	}
}

// themChinhNgay điền số của chính ngày d theo lúc đọc: ô chưa bắt đầu là null, giờ đông chỉ có khi hết giờ bán.
func (n *NhipNgay) themChinhNgay(d time.Time, tong [10]int64) {
	moCua := time.Date(d.Year(), d.Month(), d.Day(), 6, 0, 0, 0, shopLoc)
	for i := range n.Slots {
		if !n.ReadAt.Before(moCua.Add(time.Duration(i) * 30 * time.Minute)) {
			so := tong[i]
			n.Slots[i].DayOrders = &so
		}
	}
	if !n.ReadAt.Before(moCua.Add(5 * time.Hour)) {
		n.DayPeakFrom, n.DayPeakTo, n.DayQuietFrom = KhoangDong(tong)
	}
}

// KhoangDong tính Đông nhất và Vắng từ trên tổng đơn mười ô (ADR-165 điểm 5–6); không đơn nào thì cả ba nil.
func KhoangDong(tong [10]int64) (peakFrom, peakTo, quietFrom *string) {
	var maxVal int64
	peakIdx := -1
	for i := 0; i < 10; i++ {
		if tong[i] > maxVal {
			maxVal = tong[i]
			peakIdx = i
		}
	}
	if peakIdx >= 0 {
		startIdx := peakIdx
		for startIdx > 0 && 10*tong[startIdx-1] >= 8*maxVal {
			startIdx--
		}
		endIdx := peakIdx
		for endIdx < 9 && 10*tong[endIdx+1] >= 8*maxVal {
			endIdx++
		}
		pf := oGioDau[startIdx]
		pt := oGioCuoi[endIdx]
		peakFrom = &pf
		peakTo = &pt
		for j := endIdx + 1; j < 10; j++ {
			if 2*tong[j] <= maxVal {
				qf := oGioDau[j]
				quietFrom = &qf
				break
			}
		}
	}
	return peakFrom, peakTo, quietFrom
}

// CacO là giờ đầu của mười ô nửa giờ trong giờ bán.
func CacO() []string { return append([]string{}, oGioDau[:]...) }

// HetGioBan nói mốc ấy đã qua 11:00 của ngày bán chưa.
func HetGioBan(moc time.Time) bool { return moc.In(shopLoc).Hour() >= 11 }
