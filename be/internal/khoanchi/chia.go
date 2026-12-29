package khoanchi

import (
	"context"
	"math/bits"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// Khoản trả theo tháng và khoản chia nhiều ngày (TQ3-20, ADR-182 điểm 5–7, 10).

var DatTraThang = authz.Door{Code: "khoanchi/dat_tra_thang", Need: authz.NeedOwner}

// TranNgayChia là trần số ngày chia một khoản (ADR-182 điểm 6), cùng số với CHECK của database.
const TranNgayChia = 366

// PhanChia là phần của tien nằm giữa hai mốc cộng dồn truoc và den trên tong (ADR-182 điểm 10):
// floor(tien×den÷tong) − floor(tien×truoc÷tong), nên cộng mọi phần liền nhau lại đúng bằng tien.
// Đòi tien ≥ 0, 0 ≤ truoc ≤ den ≤ tong, tong > 0; phép nhân đi qua 128 bit nên không tràn.
func PhanChia(tien, truoc, den, tong int64) int64 {
	san := func(moc int64) int64 {
		cao, thap := bits.Mul64(uint64(tien), uint64(moc))
		thuong, _ := bits.Div64(cao, thap, uint64(tong))
		return int64(thuong)
	}
	return san(den) - san(truoc)
}

// kiemChia điền tháng hoá đơn và số ngày chia của lần ghi. cu là khoản đang sửa, nil khi ghi mới; trường không gửi
// thì giữ giá trị cũ. Khoản cũ chưa có tháng vẫn sửa được mà không phải khai tháng (không ai đoán, điểm 5).
func kiemChia(loai loaiDaTim, cu *khoanDangKhoa, p *YeuCau) error {
	var thangCu *string
	if cu != nil {
		thangCu = ngayHoacNil(cu.BillMonth)
		if !p.MonthSent {
			p.BillMonth = thangCu
		}
		if !p.SpreadSent {
			p.SpreadDays = int64(cu.SpreadDays)
		}
	} else if !p.SpreadSent {
		p.SpreadDays = 1
	}
	if p.BillMonth != nil && (p.OnCredit || cu != nil && cu.OnCredit) {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "bill_month"}
	}
	// Công của chủ quán không phải tiền nợ ai.
	if p.OnCredit && loai.BilledMonthly || loai.OwnerWage && (p.OnCredit || cu != nil && cu.OnCredit) {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "on_credit"}
	}
	cungLoai := cu != nil && cu.ExpenseCategoryID == p.CategoryID
	switch {
	case loai.TracksSupply && p.BillMonth != nil,
		!loai.BilledMonthly && p.BillMonth != nil && !(cungLoai && thangCu != nil),
		loai.BilledMonthly && p.BillMonth == nil && !(cungLoai && thangCu == nil):
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "bill_month"}
	case p.SpreadDays != 1 && (loai.TracksSupply || p.BillMonth != nil):
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "spread_days"}
	}
	return nil
}

// DatCoTraThang bật hay tắt cờ trả theo tháng; không tính lại khoản cũ.
func (s *Service) DatCoTraThang(ctx context.Context, actor, id int64, bat bool, reason string) (out Loai, err error) {
	err = authz.Run(ctx, s.pool, actor, DatTraThang, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		// Khoá để ghi ngay từ đầu: lần ghi khoản chi đang giữ loại này (FOR SHARE) phải xong trước.
		if e := repo.khoaLoai(ctx, id); e != nil {
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		}
		loai, e := repo.timLoai(ctx, id)
		if e != nil {
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		}
		if bat && loai.TracksSupply {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "billed_monthly"}
		}
		return vongdoi.CoVet(ctx, tx, reason, func() error {
			var e error
			out, e = repo.datTraThang(ctx, id, bat)
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		})
	})
	return
}

// SuaCachChia đổi tháng hoá đơn và số ngày chia qua cửa Sua, giữ nguyên mọi ô khác của khoản. Không khoá ngày két: hai con số này không vào phép
// đối soát (I-021), nên ngày đã ký vẫn đổi được (ADR-182 điểm 7).
func (s *Service) SuaCachChia(ctx context.Context, actor, id int64, p YeuCau) (out Khoan, err error) {
	err = authz.Run(ctx, s.pool, actor, Sua, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		cu, e := repo.khoaKhoan(ctx, id)
		if e != nil {
			return notFound(e, apierr.CodeExpenseNotFound)
		}
		loai, e := repo.timLoai(ctx, cu.ExpenseCategoryID)
		if e != nil {
			return notFound(e, apierr.CodeExpenseCategoryNotFound)
		}
		giu, e := repo.docKhoan(ctx, id)
		if e != nil {
			return e
		}
		p.CategoryID, p.ItemID, p.Amount = giu.CategoryID, giu.ItemID, giu.Amount
		p.PaidDate, p.ReceivedDate = giu.PaidDate, giu.ReceivedDate
		if e := kiemChia(loai, &cu, &p); e != nil {
			return e
		}
		if e := vongdoi.CoVet(ctx, tx, p.Reason, func() error { return repo.sua(ctx, id, p) }); e != nil {
			return e
		}
		out, e = repo.docKhoan(ctx, id)
		return e
	})
	return
}

// Trạng thái số tiền tháng của một loại.
const (
	DaGhiHoaDon = "billed"
	TamThangCu  = "previous_month"
	ChuaCoSo    = "missing"
)

type KhoanThang struct {
	CategoryID int64  `json:"expense_category_id"`
	Name       string `json:"name"`
	Status     string `json:"status"`
	Month      *int64 `json:"month_vnd"`
	Day        *int64 `json:"day_vnd"`
}
type TraThang struct {
	Date         string       `json:"date"`
	Month        string       `json:"month"`
	DaysInMonth  int          `json:"days_in_month"`
	Items        []KhoanThang `json:"items"`
	MonthTotal   *int64       `json:"month_total_vnd"`
	DayTotal     *int64       `json:"day_total_vnd"`
	MissingCount int          `json:"missing_count"`
}

func (s *Service) DocTraThang(ctx context.Context, nguoi int64, ngay string) (out TraThang, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		out, err = TraThangTrongGiaoDich(ctx, tx, ngay)
		return err
	})
	return
}

// TraThangTrongGiaoDich đọc các khoản tháng và phần của đúng ngày ấy; ngay đã đúng hình YYYY-MM-DD.
func TraThangTrongGiaoDich(ctx context.Context, tx pgx.Tx, ngay string) (TraThang, error) {
	ds, err := TraThangKhoang(ctx, tx, ngay, ngay)
	if err != nil {
		return TraThang{}, err
	}
	return ds[0], nil
}

// TraThangKhoang đọc như trên cho mỗi ngày từ tu tới den, mỗi tháng một lần đọc; đòi tu không sau den.
func TraThangKhoang(ctx context.Context, tx pgx.Tx, tu, den string) ([]TraThang, error) {
	d, err := time.Parse(time.DateOnly, tu)
	if err != nil {
		return nil, err
	}
	cuoi, err := time.Parse(time.DateOnly, den)
	if err != nil {
		return nil, err
	}
	repo := newRepository(tx)
	var rows []dongTraThang
	var out []TraThang
	for dau := (time.Time{}); !d.After(cuoi); d = d.AddDate(0, 0, 1) {
		if thang := time.Date(d.Year(), d.Month(), 1, 0, 0, 0, 0, time.UTC); thang != dau {
			dau = thang
			if rows, err = repo.docTraThang(ctx, dau.Format(time.DateOnly)); err != nil {
				return nil, err
			}
		}
		x, err := phanThangCuaNgay(rows, d)
		if err != nil {
			return nil, err
		}
		out = append(out, x)
	}
	return out, nil
}

func phanThangCuaNgay(rows []dongTraThang, d time.Time) (TraThang, error) {
	dau := time.Date(d.Year(), d.Month(), 1, 0, 0, 0, 0, time.UTC)
	soNgay := dau.AddDate(0, 1, -1).Day()
	out := TraThang{Date: d.Format(time.DateOnly), Month: dau.Format(time.DateOnly), DaysInMonth: soNgay, Items: []KhoanThang{}}
	var thang, mot int64
	for _, r := range rows {
		k := KhoanThang{CategoryID: r.ID, Name: r.Name, Status: ChuaCoSo}
		var tien int64
		switch {
		case r.ThisCount > 0:
			k.Status, tien = DaGhiHoaDon, r.ThisVnd
		case r.LastCount > 0:
			k.Status, tien = TamThangCu, r.LastVnd
		}
		if k.Status == ChuaCoSo {
			out.MissingCount++
		} else {
			phan := PhanChia(tien, int64(d.Day()-1), int64(d.Day()), int64(soNgay))
			k.Month, k.Day = &tien, &phan
			if thang+tien < thang {
				return TraThang{}, apierr.Error{Code: apierr.CodeInternalError}
			}
			thang += tien
			mot += phan
		}
		out.Items = append(out.Items, k)
	}
	// Không loại nào có số thì tổng là chưa biết, không phải 0.
	if out.MissingCount == 0 || out.MissingCount < len(rows) {
		out.MonthTotal, out.DayTotal = &thang, &mot
	}
	return out, nil
}
