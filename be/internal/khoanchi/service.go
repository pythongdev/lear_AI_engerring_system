// Package khoanchi giữ cửa khoản chi của chủ quán (P3A-01, I-029 · I-021).
package khoanchi

import (
	"context"
	"encoding/json"
	"errors"
	"math"
	"sort"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nguyenlieu"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ThemLoai = authz.Door{Code: "khoanchi/them_loai", Need: authz.NeedOwner}
var Ghi = authz.Door{Code: "khoanchi/ghi", Need: authz.NeedOwner}
var Sua = authz.Door{Code: "khoanchi/sua", Need: authz.NeedOwner}

type KhoanCon struct {
	LastPaidDate *string `json:"last_paid_date"` // ngày chi gần nhất trên mọi ngày, chưa chi thì null (KC-05)
	ID           int64   `json:"expense_item_id"`
	CategoryID   int64   `json:"expense_category_id"`
	Name         string  `json:"name"`
	SupplyItemID *int64  `json:"supply_item_id"`
}
type Loai struct {
	LastPaidDate *string    `json:"last_paid_date"` // ngày chi gần nhất trên mọi ngày, chưa chi thì null (KC-05)
	Items        []KhoanCon `json:"items"`
	ID           int64      `json:"expense_category_id"`
	Name         string     `json:"name"`
	PaidFromTill bool       `json:"paid_from_till"`
	TracksSupply bool       `json:"tracks_supply"`
	Monthly      bool       `json:"billed_monthly"` // trả theo tháng (ADR-182 điểm 5)
	OwnerWage    bool       `json:"owner_wage"`     // công của chủ quán: trừ vào lãi mà tiền không rời tay (ADR-187 điểm 2)
}
type Khoan struct {
	ItemID       *int64  `json:"expense_item_id"`
	ItemName     *string `json:"item_name"`
	ID           int64   `json:"expense_id"`
	CategoryID   int64   `json:"expense_category_id"`
	CategoryName string  `json:"category_name"`
	PaidFromTill bool    `json:"paid_from_till"`
	Amount       int64   `json:"amount_vnd"`
	PaidDate     string  `json:"paid_date"`
	ReceivedDate *string `json:"received_date"`
	BillMonth    *string `json:"bill_month"`
	SpreadDays   int64   `json:"spread_days"`
	MuaHang
	SupplierName *string   `json:"supplier_name"`
	PersonID     int64     `json:"person_id"`
	PersonName   string    `json:"person_name"`
	CreatedAt    time.Time `json:"created_at"`
}

// MuaHang là mua của mối nào, số chứng từ, và mua nợ hay trả ngay (TKY-19). Vắng cả ba là trả ngay, không ghi mối.
type MuaHang struct {
	SupplierID *int64  `json:"supplier_id"`
	DocumentNo *string `json:"document_no"`
	OnCredit   bool    `json:"on_credit"`
}
type YeuCau struct {
	ItemID     *int64 `json:"expense_item_id"`
	CategoryID int64  `json:"expense_category_id"`
	Amount     int64  `json:"amount_vnd"`
	PaidDate   string `json:"paid_date"`
	MuaHang
	ReceivedDate     *string `json:"received_date"`
	PurchasedMeasure *string `json:"purchased_measure"`
	Reason           string  `json:"reason"`
	BillMonth        *string `json:"bill_month"`
	SpreadDays       int64   `json:"spread_days"`
	MonthSent        bool    `json:"-"`
	SpreadSent       bool    `json:"-"`
	ReceivedSent     bool    `json:"-"`
	MeasureSent      bool    `json:"-"`
	PurchaseSent     bool    `json:"-"`
}

func (p *YeuCau) UnmarshalJSON(b []byte) error {
	type plain YeuCau
	var v plain
	if err := json.Unmarshal(b, &v); err != nil {
		return err
	}
	var fields map[string]json.RawMessage
	if err := json.Unmarshal(b, &fields); err != nil {
		return err
	}
	*p = YeuCau(v)
	_, p.ReceivedSent = fields["received_date"]
	_, p.MeasureSent = fields["purchased_measure"]
	_, p.MonthSent = fields["bill_month"]
	_, p.SpreadSent = fields["spread_days"]
	for _, o := range []string{"supplier_id", "document_no", "on_credit"} {
		if _, co := fields[o]; co {
			p.PurchaseSent = true
		}
	}
	return nil
}

type BoLoc struct {
	From, To     string
	CategoryID   *int64
	ItemID       *int64
	PaidFromTill *bool
}
type TongLoai struct {
	CategoryID int64 `json:"expense_category_id"`
	Total      int64 `json:"total_vnd"`
}
type TongCon struct {
	ItemID   int64  `json:"expense_item_id"`
	Total    int64  `json:"total_vnd"`
	LastDate string `json:"last_paid_date"`
}

// TongNgay là số khoản và tổng tiền của một ngày chi trong tập lọc; backend cộng, FE chỉ bày (KC-05).
type TongNgay struct {
	PaidDate string `json:"paid_date"`
	Count    int64  `json:"expense_count"`
	Total    int64  `json:"total_vnd"`
}
type DanhSach struct {
	DayTotals      []TongNgay `json:"day_totals"`
	CategoryTotals []TongLoai `json:"category_totals"`
	ItemTotals     []TongCon  `json:"item_totals"`
	From           string     `json:"from"`
	To             string     `json:"to"`
	Expenses       []Khoan    `json:"expenses"`
	Total          int64      `json:"total_vnd"`
	// Phần của Total là mua nợ.
	CreditTotal int64 `json:"credit_total_vnd"`
}
type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

func (s *Service) ThemLoai(ctx context.Context, nguoi int64, ten string, tuKet, tracks, thang bool) (out Loai, err error) {
	err = authz.Run(ctx, s.pool, nguoi, ThemLoai, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).themLoai(ctx, ten, tuKet, tracks, thang)
		return e
	})
	return
}
func (s *Service) DocLoai(ctx context.Context, nguoi int64) (out []Loai, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docLoai(ctx)
		return e
	})
	return
}

// GhiKhoan nhận hình đã kiểm; ngày của quán luôn quy bằng PostgreSQL.
func (s *Service) GhiKhoan(ctx context.Context, nguoi int64, p YeuCau) (out Khoan, err error) {
	err = authz.Run(ctx, s.pool, nguoi, Ghi, func(tx pgx.Tx) error {
		var e error
		out, e = ghiTrongGiaoDich(ctx, tx, p)
		return e
	})
	return
}
func ghiTrongGiaoDich(ctx context.Context, tx pgx.Tx, p YeuCau) (Khoan, error) {
	repo := newRepository(tx)
	tuKet, supply, err := kiemKhoan(ctx, tx, repo, &p, nil)
	if err != nil {
		return Khoan{}, err
	}
	// Mua nợ thì tiền chưa rời két; két đọc ở lần trả.
	if tuKet && !p.OnCredit {
		if err := ngayban.KhoaChuaKy(ctx, tx, p.PaidDate); err != nil {
			return Khoan{}, err
		}
	}
	if p.PurchasedMeasure != nil {
		if err := nguyenlieu.DatMuaTrongGiaoDich(ctx, tx, *supply, *p.ReceivedDate, *p.PurchasedMeasure, p.Reason); err != nil {
			return Khoan{}, err
		}
	}
	id, err := repo.ghi(ctx, p)
	if err != nil {
		return Khoan{}, err
	}
	return repo.docKhoan(ctx, id)
}
func (s *Service) SuaKhoan(ctx context.Context, nguoi, id int64, p YeuCau) (out Khoan, err error) {
	err = authz.Run(ctx, s.pool, nguoi, Sua, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		cu, err := repo.khoaKhoan(ctx, id)
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeExpenseNotFound}
		}
		if err != nil {
			return err
		}
		ketMoi, _, err := kiemKhoan(ctx, tx, repo, &p, &cu)
		if err != nil {
			return err
		}
		var ngay []string
		if cu.LeavesTill {
			ngay = append(ngay, cu.PaidDate)
		}
		if ketMoi && !cu.OnCredit {
			ngay = append(ngay, p.PaidDate)
		}
		if err := ngayban.KhoaChuaKy(ctx, tx, ngay...); err != nil {
			return err
		}
		if err := vongdoi.CoVet(ctx, tx, p.Reason, func() error { return repo.sua(ctx, id, p) }); err != nil {
			return err
		}
		out, err = repo.docKhoan(ctx, id)
		return err
	})
	return
}
func kiemKhoan(ctx context.Context, tx pgx.Tx, repo repository, p *YeuCau, cu *khoanDangKhoa) (bool, *int64, error) {
	moc, err := ngayban.DongHo(ctx, tx)
	if err != nil {
		return false, nil, err
	}
	future, err := repo.ngayTuongLai(ctx, p.PaidDate, moc)
	if err != nil {
		return false, nil, err
	}
	if future {
		return false, nil, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "paid_date"}
	}
	category, err := repo.timLoai(ctx, p.CategoryID)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil, apierr.Error{Code: apierr.CodeExpenseCategoryNotFound}
	}
	if err != nil {
		return false, nil, err
	}
	if err := kiemChia(category, cu, p); err != nil {
		return false, nil, err
	}
	var supply *int64
	if p.ItemID != nil {
		if supply, err = repo.timKhoanCon(ctx, *p.ItemID, p.CategoryID); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return false, nil, apierr.Error{Code: apierr.CodeExpenseItemNotFound}
			}
			return false, nil, err
		}
	}
	if supply == nil {
		if p.ReceivedSent {
			return false, nil, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "received_date"}
		}
		if p.MeasureSent {
			return false, nil, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "purchased_measure"}
		}
	} else if p.ReceivedDate == nil {
		d := p.PaidDate
		p.ReceivedDate = &d
	}
	return category.PaidFromTill, supply, nil
}

func (s *Service) Doc(ctx context.Context, nguoi int64, loc BoLoc) (out DanhSach, err error) {
	out = DanhSach{From: loc.From, To: loc.To, DayTotals: []TongNgay{}, CategoryTotals: []TongLoai{}, ItemTotals: []TongCon{}}
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var err error
		out.Expenses, err = newRepository(tx).doc(ctx, loc)
		if err != nil {
			return err
		}
		ci := map[int64]int{}
		ii := map[int64]int{}
		di := map[string]int{}
		for _, k := range out.Expenses {
			if k.Amount > math.MaxInt64-out.Total {
				return apierr.Error{Code: apierr.CodeInternalError}
			}
			out.Total += k.Amount
			if k.OnCredit {
				out.CreditTotal += k.Amount
			}
			index, ok := ci[k.CategoryID]
			if !ok {
				index = len(out.CategoryTotals)
				ci[k.CategoryID] = index
				out.CategoryTotals = append(out.CategoryTotals, TongLoai{CategoryID: k.CategoryID})
			}
			out.CategoryTotals[index].Total += k.Amount
			dIndex, ok := di[k.PaidDate]
			if !ok {
				dIndex = len(out.DayTotals)
				di[k.PaidDate] = dIndex
				out.DayTotals = append(out.DayTotals, TongNgay{PaidDate: k.PaidDate})
			}
			out.DayTotals[dIndex].Count++
			out.DayTotals[dIndex].Total += k.Amount
			if k.ItemID != nil {
				index, ok := ii[*k.ItemID]
				if !ok {
					index = len(out.ItemTotals)
					ii[*k.ItemID] = index
					out.ItemTotals = append(out.ItemTotals, TongCon{ItemID: *k.ItemID})
				}
				out.ItemTotals[index].Total += k.Amount
				if k.PaidDate > out.ItemTotals[index].LastDate {
					out.ItemTotals[index].LastDate = k.PaidDate
				}
			}
		}
		// Ngày mới trước; mỗi ngày là phép cộng của đúng các khoản đã cộng vào tổng kỳ ở trên.
		sort.Slice(out.DayTotals, func(a, b int) bool { return out.DayTotals[a].PaidDate > out.DayTotals[b].PaidDate })
		return nil
	})
	return
}
