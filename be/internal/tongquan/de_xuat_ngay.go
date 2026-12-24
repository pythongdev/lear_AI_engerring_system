package tongquan

import (
	"context"
	"fmt"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ket"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhipngay"
	"github.com/jackc/pgx/v5"
)

// Ngưỡng của bảy luật theo ngày (ADR-175 điểm 6); đổi ngưỡng là sửa hằng ở đây kèm task mới.
const (
	choMonToiThieu       = 10 * time.Minute // N7
	truocGioVang         = 30 * time.Minute // N4
	phanMuoiSang   int64 = 7                // N6: 70% mức thường trước 08:30
	phanMuoiCa     int64 = 8                // N5: 80% mức thường cả ngày
	soOSang              = 5                // N6: năm ô 06:00 … 08:00, tức trước 08:30
	phutXetSang          = 8*60 + 30
	phutHetBan           = 11 * 60
)

var gioVietNam = time.FixedZone("Asia/Ho_Chi_Minh", 7*3600)

type DeXuatCuaNgay struct {
	SaleDate  string       `json:"sale_date"`
	ReadAt    time.Time    `json:"read_at"`
	Proposals []DeXuatNgay `json:"proposals"`
}

type DeXuatNgay struct {
	RuleCode string           `json:"rule_code"`
	Params   DeXuatNgayParams `json:"params"`
}

// DeXuatNgayParams luôn đủ khoá; trường không thuộc luật là [] hoặc null.
type DeXuatNgayParams struct {
	People         []NguoiNghi `json:"people"`
	Tables         []BanCho    `json:"tables"`
	Dates          []string    `json:"dates"`
	OrderCount     *int64      `json:"order_count"`
	UsualOrders    *string     `json:"usual_orders"`
	WorkerCount    *int32      `json:"worker_count"`
	MinimumWorkers *int32      `json:"minimum_workers"`
	QuietFrom      *string     `json:"quiet_from"`
}

type NguoiNghi struct {
	PersonID    int64  `json:"person_id"`
	DisplayName string `json:"display_name"`
}

type BanCho struct {
	TableSessionID int64    `json:"table_session_id"`
	TableLabels    []string `json:"table_labels"`
	WaitingMinutes int64    `json:"waiting_minutes"`
	tu             time.Time
}

// nhipNgay là tổng đơn trên các ngày mẫu (Usual…) và của chính hôm nay (Day…), từ GET /day-rhythm.
type nhipNgay struct {
	DaysCounted, UsualEarly, UsualAll, DayEarly, DayAll int64
}

type vaoDeXuatNgay struct {
	Luc            time.Time
	Nghi           []NguoiNghi
	Khai, ToiThieu *int32
	ChuaDoiSoat    []string
	DonGiao        int64
	VangTu         *string
	Nhip           nhipNgay
	Ban            []BanCho // đợi lâu nhất trước
}

func phutTrongNgay(luc time.Time) int {
	vn := luc.In(gioVietNam)
	return vn.Hour()*60 + vn.Minute()
}

// itHon: số đơn hôm nay ≤ phanMuoi/10 mức thường; không có mức thường thì không bật.
func itHon(nay, tong, ngay, phanMuoi int64) bool {
	return ngay > 0 && tong > 0 && 10*nay*ngay <= phanMuoi*tong
}

// deXuatNgay xét bảy luật trên số đã đọc, trả theo thứ tự bảng ADR-175; thiếu dữ liệu thì luật không bật.
func deXuatNgay(vao vaoDeXuatNgay) []DeXuatNgay {
	out := []DeXuatNgay{}
	them := func(ma string, dien func(*DeXuatNgayParams)) {
		p := DeXuatNgayParams{People: []NguoiNghi{}, Tables: []BanCho{}, Dates: []string{}}
		dien(&p)
		out = append(out, DeXuatNgay{RuleCode: ma, Params: p})
	}
	phut := phutTrongNgay(vao.Luc)
	donSoVoiThuong := func(nay, tong int64) func(*DeXuatNgayParams) {
		return func(p *DeXuatNgayParams) {
			phanMuoi := (10*tong + vao.Nhip.DaysCounted/2) / vao.Nhip.DaysCounted
			thuong := fmt.Sprintf("%d.%d", phanMuoi/10, phanMuoi%10)
			p.OrderCount, p.UsualOrders = &nay, &thuong
		}
	}

	ban := []BanCho{}
	for _, b := range vao.Ban {
		if cho := vao.Luc.Sub(b.tu); cho >= choMonToiThieu {
			b.WaitingMinutes = int64(cho / time.Minute)
			ban = append(ban, b)
		}
	}
	if len(ban) > 0 {
		them("N7", func(p *DeXuatNgayParams) { p.Tables = ban })
	}
	if vao.DonGiao > 0 && vao.VangTu != nil && phut < phutHetBan {
		if vang, err := time.Parse("15:04", *vao.VangTu); err == nil &&
			phut >= vang.Hour()*60+vang.Minute()-int(truocGioVang/time.Minute) {
			them("N4", func(p *DeXuatNgayParams) { p.OrderCount, p.QuietFrom = &vao.DonGiao, vao.VangTu })
		}
	}
	if phut >= phutXetSang && phut < phutHetBan && itHon(vao.Nhip.DayEarly, vao.Nhip.UsualEarly, vao.Nhip.DaysCounted, phanMuoiSang) {
		them("N6", donSoVoiThuong(vao.Nhip.DayEarly, vao.Nhip.UsualEarly))
	}
	if phut >= phutHetBan && itHon(vao.Nhip.DayAll, vao.Nhip.UsualAll, vao.Nhip.DaysCounted, phanMuoiCa) {
		them("N5", donSoVoiThuong(vao.Nhip.DayAll, vao.Nhip.UsualAll))
	}
	if vao.Khai != nil && vao.ToiThieu != nil && *vao.Khai < *vao.ToiThieu {
		them("N2", func(p *DeXuatNgayParams) { p.WorkerCount, p.MinimumWorkers = vao.Khai, vao.ToiThieu })
	}
	if len(vao.Nghi) > 0 {
		them("N1", func(p *DeXuatNgayParams) { p.People = vao.Nghi })
	}
	if phut >= phutHetBan && len(vao.ChuaDoiSoat) > 0 {
		them("N3", func(p *DeXuatNgayParams) { p.Dates = vao.ChuaDoiSoat })
	}
	return out
}

func tomTatNhip(n nhipngay.NhipNgay) nhipNgay {
	out := nhipNgay{DaysCounted: n.DaysCounted}
	for i, o := range n.Slots {
		var nay int64
		if o.DayOrders != nil {
			nay = *o.DayOrders
		}
		out.UsualAll += o.OrderCount
		out.DayAll += nay
		if i < soOSang {
			out.UsualEarly += o.OrderCount
			out.DayEarly += nay
		}
	}
	return out
}

// DocDeXuatNgay chỉ đọc, không cất. Đóng giao dịch của mình trước khi gọi nhipngay và ket, như Doc.
func (s *Service) DocDeXuatNgay(ctx context.Context, nguoi int64) (out DeXuatCuaNgay, err error) {
	var vao vaoDeXuatNgay
	var ngay string
	var d time.Time
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		if vao.Luc, e = ngayban.DongHo(ctx, tx); e != nil {
			return e
		}
		repo := newRepository(tx)
		if ngay, e = repo.ngay(ctx, vao.Luc); e != nil {
			return e
		}
		if d, e = time.Parse(time.DateOnly, ngay); e != nil {
			return e
		}
		if vao.Nghi, e = repo.baoNghi(ctx, d.AddDate(0, 0, 1).Format(time.DateOnly)); e != nil {
			return e
		}
		khai, e := repo.moiNhat(ctx, ngay)
		if e != nil {
			return e
		}
		if khai != nil {
			vao.Khai = &khai.WorkerCount
		}
		toiThieu, e := repo.toiThieu(ctx, ngay)
		if e != nil {
			return e
		}
		if toiThieu != nil {
			vao.ToiThieu = &toiThieu.MinimumWorkers
		}
		if vao.DonGiao, e = repo.donGiaoChuaDi(ctx, ngay); e != nil {
			return e
		}
		vao.Ban, e = repo.banCho(ctx)
		return e
	})
	if err != nil {
		return out, err
	}
	nhip, err := nhipngay.NewService(s.pool).Doc(ctx, nguoi, ngay)
	if err != nil {
		return out, err
	}
	vao.VangTu, vao.Nhip = nhip.QuietFrom, tomTatNhip(nhip)
	if phutTrongNgay(vao.Luc) >= phutHetBan { // N3 chỉ xét từ 11:00, nên trước đó không đọc sổ ngày nào.
		so := ket.NewService(s.pool)
		for i := d.AddDate(0, 0, 1-d.Day()); i.Before(d); i = i.AddDate(0, 0, 1) {
			state, e := so.DocTrangThaiNgay(ctx, i.Format(time.DateOnly))
			if e != nil {
				return out, e
			}
			if state.Status == nil || *state.Status != "reconciled" {
				vao.ChuaDoiSoat = append(vao.ChuaDoiSoat, i.Format(time.DateOnly))
			}
		}
	}
	return DeXuatCuaNgay{SaleDate: ngay, ReadAt: vao.Luc, Proposals: deXuatNgay(vao)}, nil
}
