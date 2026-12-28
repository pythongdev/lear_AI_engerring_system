// Package nomoi giữ mối hàng và các lần trả nợ mối (TKY-19, ADR-187 điểm 5, I-055). Lần mua nợ không ở đây: nó là một khoản chi mang cờ mua nợ, ghi ở khoanchi.
package nomoi

import (
	"context"
	"errors"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ThemMoi = authz.Door{Code: "nomoi/them_moi", Need: authz.NeedOwner}
	SuaMoi  = authz.Door{Code: "nomoi/sua_moi", Need: authz.NeedOwner}
	// AnMoi giữ cả ẩn lẫn mở lại.
	AnMoi    = authz.Door{Code: "nomoi/an_moi", Need: authz.NeedOwner}
	TraNo    = authz.Door{Code: "nomoi/tra_no", Need: authz.NeedOwner}
	XoaTraNo = authz.Door{Code: "nomoi/xoa_tra_no", Need: authz.NeedOwner}
)

type Moi struct {
	ID        int64   `json:"supplier_id"`
	Name      string  `json:"name"`
	Hidden    bool    `json:"hidden"`
	Bought    int64   `json:"credit_total_vnd"`
	Paid      int64   `json:"paid_total_vnd"`
	Debt      int64   `json:"debt_vnd"`
	LastBuy   *string `json:"last_purchase_date"`
	LastPayed *string `json:"last_payment_date"`
}

type DanhSach struct {
	Suppliers []Moi     `json:"suppliers"`
	DebtTotal int64     `json:"debt_total_vnd"`
	DebtCount int64     `json:"debt_supplier_count"`
	ReadAt    time.Time `json:"read_at"`
}

// DongSo là một dòng sổ: lần mua nợ (purchase, mã khoản chi) hay lần trả (payment, mã lần trả).
type DongSo struct {
	Kind         string  `json:"kind"`
	ID           int64   `json:"entry_id"`
	Date         string  `json:"date"`
	Amount       int64   `json:"amount_vnd"`
	Name         *string `json:"name"`
	DocumentNo   *string `json:"document_no"`
	PaidFromTill *bool   `json:"paid_from_till"`
}

type So struct {
	Supplier Moi      `json:"supplier"`
	Entries  []DongSo `json:"entries"`
}

type YeuCauTra struct {
	SupplierID     int64  `json:"supplier_id"`
	Amount         int64  `json:"amount_vnd"`
	PaidDate       string `json:"paid_date"`
	PaidFromTill   *bool  `json:"paid_from_till"`
	SubmissionCode string `json:"submission_code"`
}

type LanTra struct {
	ID       int64 `json:"supplier_payment_id"`
	Supplier Moi   `json:"supplier"`
}

type lanTraCu struct {
	id    int64
	gui   YeuCauTra
	daXoa bool
}

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

var dauGui = regexp.MustCompile(`^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$`)

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

func ma(raw, field string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, invalid(field)
	}
	return id, nil
}

func kiemTen(s string) (string, error) {
	s = strings.TrimSpace(s)
	if s == "" || !utf8.ValidString(s) || utf8.RuneCountInString(s) > 100 {
		return "", invalid("name")
	}
	return s, nil
}

func kiemLyDo(s string) (string, error) {
	if s = strings.TrimSpace(s); s == "" {
		return "", invalid("reason")
	}
	return s, nil
}

func (p YeuCauTra) kiem() error {
	switch d, err := time.Parse(time.DateOnly, p.PaidDate); {
	case p.SupplierID < 1:
		return invalid("supplier_id")
	case p.Amount < 1:
		return invalid("amount_vnd")
	case err != nil || d.Year() < 1:
		return invalid("paid_date")
	case p.PaidFromTill == nil:
		return invalid("paid_from_till")
	case !dauGui.MatchString(p.SubmissionCode):
		return invalid("submission_code")
	}
	return nil
}

func (p YeuCauTra) giong(q YeuCauTra) bool {
	return p.SupplierID == q.SupplierID && p.Amount == q.Amount && p.PaidDate == q.PaidDate && *p.PaidFromTill == *q.PaidFromTill
}

func (s *Service) Doc(ctx context.Context, nguoi int64) (out DanhSach, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		if out.Suppliers, e = newRepository(tx).doc(ctx, 0); e != nil {
			return e
		}
		for _, m := range out.Suppliers {
			out.DebtTotal += m.Debt
			if m.Debt > 0 {
				out.DebtCount++
			}
		}
		out.ReadAt, e = ngayban.DongHo(ctx, tx)
		return e
	})
	return out, err
}

func (s *Service) DocSo(ctx context.Context, nguoi, id int64) (out So, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		var e error
		if out.Supplier, e = r.mot(ctx, id); e != nil {
			return e
		}
		out.Entries, e = r.docSo(ctx, id)
		return e
	})
	return out, err
}

func (s *Service) Them(ctx context.Context, nguoi int64, ten string) (out Moi, err error) {
	if ten, err = kiemTen(ten); err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, nguoi, ThemMoi, func(tx pgx.Tx) error {
		r := newRepository(tx)
		id, e := r.them(ctx, ten)
		if e != nil {
			return e
		}
		out, e = r.mot(ctx, id)
		return e
	})
	return out, err
}

// sua: khoá mối → xét ẩn hay chưa → sửa có vết → đọc lại. dangAn là trạng thái mối phải đang có.
func (s *Service) sua(ctx context.Context, nguoi, id int64, cua authz.Door, lyDo string, dangAn bool, viec func(r repository) error) (out Moi, err error) {
	if lyDo, err = kiemLyDo(lyDo); err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, nguoi, cua, func(tx pgx.Tx) error {
		r := newRepository(tx)
		an, e := r.khoaMoi(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) || e == nil && an != dangAn {
			return apierr.Error{Code: apierr.CodeSupplierNotFound}
		}
		if e != nil {
			return e
		}
		if e = vongdoi.CoVet(ctx, tx, lyDo, func() error { return viec(r) }); e != nil {
			return e
		}
		out, e = r.mot(ctx, id)
		return e
	})
	return out, err
}

func (s *Service) Sua(ctx context.Context, nguoi, id int64, ten, lyDo string) (Moi, error) {
	ten, err := kiemTen(ten)
	if err != nil {
		return Moi{}, err
	}
	return s.sua(ctx, nguoi, id, SuaMoi, lyDo, false, func(r repository) error { return r.sua(ctx, id, ten) })
}

// An bỏ mối khỏi các ô chọn; còn nợ thì database từ chối (I-055).
func (s *Service) An(ctx context.Context, nguoi, id int64, lyDo string) (Moi, error) {
	return s.sua(ctx, nguoi, id, AnMoi, lyDo, false, func(r repository) error { return r.datAn(ctx, id, true) })
}

// MoLai để sửa được một lần trả ghi sai của mối đã ẩn. Tên đã có mối khác dùng thì từ chối.
func (s *Service) MoLai(ctx context.Context, nguoi, id int64, lyDo string) (Moi, error) {
	return s.sua(ctx, nguoi, id, AnMoi, lyDo, true, func(r repository) error { return r.datAn(ctx, id, false) })
}

// Tra ghi một lần trả nợ. Dấu lần gửi xét trước khi khoá ngày: gửi lại sau khi ngày đã đối soát vẫn nhận lại lần cũ.
func (s *Service) Tra(ctx context.Context, nguoi int64, p YeuCauTra) (out LanTra, guiLai bool, err error) {
	if err = p.kiem(); err != nil {
		return out, false, err
	}
	err = authz.Run(ctx, s.pool, nguoi, TraNo, func(tx pgx.Tx) error {
		r := newRepository(tx)
		cu, e := r.theoDau(ctx, p.SubmissionCode)
		if errors.Is(e, pgx.ErrNoRows) {
			if e = traMoi(ctx, tx, r, p, &guiLai); e != nil {
				return e
			}
			cu, e = r.theoDau(ctx, p.SubmissionCode)
		} else {
			guiLai = true
		}
		if e != nil {
			return e
		}
		if cu.daXoa || !cu.gui.giong(p) {
			return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
		}
		out.ID = cu.id
		out.Supplier, e = r.mot(ctx, p.SupplierID)
		return e
	})
	return out, guiLai, err
}

func traMoi(ctx context.Context, tx pgx.Tx, r repository, p YeuCauTra, guiLai *bool) error {
	chuaToi, err := r.ngayChuaToi(ctx, p.PaidDate)
	if err != nil {
		return err
	}
	if chuaToi {
		return invalid("paid_date")
	}
	if *p.PaidFromTill {
		if err := ngayban.KhoaChuaKy(ctx, tx, p.PaidDate); err != nil {
			return err
		}
	}
	n, err := r.tra(ctx, p)
	*guiLai = n == 0
	return err
}

// Xoa bỏ một lần trả ghi sai. Chỉ tiền lấy từ két mới đòi ngày chưa đối soát: lần trả không phải khoản chi, và không có cửa sửa số nên chặn cả tiền riêng là
// một lần gõ nhầm kẹt mãi.
func (s *Service) Xoa(ctx context.Context, nguoi, id int64, lyDo string) error {
	lyDo, err := kiemLyDo(lyDo)
	if err != nil {
		return err
	}
	return authz.Run(ctx, s.pool, nguoi, XoaTraNo, func(tx pgx.Tx) error {
		r := newRepository(tx)
		ngay, tuKet, e := r.khoaLanTra(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSupplierPaymentNotFound}
		}
		if e == nil && tuKet {
			e = ngayban.KhoaChuaKy(ctx, tx, ngay)
		}
		if e != nil {
			return e
		}
		return vongdoi.CoVet(ctx, tx, lyDo, func() error { return r.xoa(ctx, id) })
	})
}
