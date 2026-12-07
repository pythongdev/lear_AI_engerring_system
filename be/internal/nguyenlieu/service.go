// Package nguyenlieu giữ sổ con số do chủ quán nhập (P3A-02, I-025 · I-026).
package nguyenlieu

import (
	"context"
	"errors"
	"regexp"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ThemThu = authz.Door{Code: "nguyenlieu/them_thu", Need: authz.NeedOwner}
var DatDonVi = authz.Door{Code: "nguyenlieu/dat_don_vi", Need: authz.NeedOwner}
var GhiSo = authz.Door{Code: "nguyenlieu/ghi_so", Need: authz.NeedOwner}
var DatTiLe = authz.Door{Code: "nguyenlieu/dat_ti_le", Need: authz.NeedOwner}
var DatSoNgay = authz.Door{Code: "nguyenlieu/dat_so_ngay", Need: authz.NeedOwner}
var SuaSo = authz.Door{Code: "nguyenlieu/sua_so", Need: authz.NeedOwner}
var DoiTenThu = authz.Door{Code: "nguyenlieu/doi_ten_thu", Need: authz.NeedCallingDoor}
var NgungThu = authz.Door{Code: "nguyenlieu/ngung_thu", Need: authz.NeedCallingDoor}

// SoNgayMuonDuMacDinh áp dụng khi thứ chưa đặt số ngày riêng (ADR-149 điểm 7).
const SoNgayMuonDuMacDinh = 3

var measurePattern = regexp.MustCompile(`^(0|[1-9][0-9]{0,8})(\.[0-9]{1,3})?$`)

func DoLuongHopLe(s string) bool { return measurePattern.MatchString(s) }

type Thu struct {
	ReminderRatio         string     `json:"reminder_ratio"`
	LatestPurchaseDate    *string    `json:"latest_purchase_date"`
	LatestPurchaseMeasure *string    `json:"latest_purchase_measure"`
	ReminderStatus        string     `json:"reminder_status"`
	CheckReminder         bool       `json:"check_reminder"`
	ExpenseItemID         *int64     `json:"expense_item_id"`
	ExpenseCategoryID     *int64     `json:"expense_category_id"`
	StoppedAt             *time.Time `json:"stopped_at"`
	ID                    int64      `json:"supply_item_id"`
	Name                  string     `json:"name"`
	PurchaseUnit          *string    `json:"purchase_unit"`
	PurchasedTotal        string     `json:"purchased_total"`
	UsedTotal             string     `json:"used_total"`
	Balance               string     `json:"balance"`
	UsageEstimate         UocTinh    `json:"usage_estimate"`
	TargetDays            int32      `json:"target_days"`
	TargetDaysIsDefault   bool       `json:"target_days_is_default"`
}
type UocTinh struct {
	Status       string  `json:"status"`
	UsageDays    int32   `json:"usage_days"`
	UsedInWindow string  `json:"used_in_window"`
	DaysLeft     *string `json:"days_left"`
}
type ConSo struct {
	ID         int64     `json:"supply_day_entry_id"`
	ItemID     int64     `json:"supply_item_id"`
	EntryDate  string    `json:"entry_date"`
	Kind       string    `json:"kind"`
	Measure    string    `json:"measure"`
	PersonID   int64     `json:"person_id"`
	PersonName string    `json:"person_name"`
	CreatedAt  time.Time `json:"created_at"`
}
type ChiTiet struct {
	Thu
	Entries []ConSo `json:"entries"`
}
type YeuCau struct {
	ItemID    int64  `json:"supply_item_id"`
	EntryDate string `json:"entry_date"`
	Kind      string `json:"kind"`
	Measure   string `json:"measure"`
	Reason    string `json:"reason"`
}
type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

func (s *Service) Them(ctx context.Context, nguoi int64, ten, donVi string) (out Thu, err error) {
	err = authz.Run(ctx, s.pool, nguoi, ThemThu, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		id, e := repo.them(ctx, ten, donVi)
		if e != nil {
			return e
		}
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out, e = repo.docThu(ctx, id, moc)
		return e
	})
	return
}
func (s *Service) Dat(ctx context.Context, nguoi, id int64, donVi string) (out Thu, err error) {
	err = authz.Run(ctx, s.pool, nguoi, DatDonVi, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		daCo, e := repo.khoaThu(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSupplyItemNotFound}
		}
		if e != nil {
			return e
		}
		if daCo {
			return apierr.Error{Code: apierr.CodeSupplyItemUnitAlreadySet}
		}
		if e = vongdoi.CoVet(ctx, tx, "nguyenlieu/dat_don_vi: đặt đơn vị lần đầu", func() error { return repo.dat(ctx, id, donVi) }); e != nil {
			return e
		}
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out, e = repo.docThu(ctx, id, moc)
		return e
	})
	return
}
func (s *Service) Ghi(ctx context.Context, nguoi int64, p YeuCau) (out ConSo, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GhiSo, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		future, e := repo.ngayTuongLai(ctx, p.EntryDate, moc)
		if e != nil {
			return e
		}
		if future {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "entry_date"}
		}
		// Khoá ngoại ánh xạ sang supply_item_not_found trong cùng giao dịch ghi.
		id, e := repo.ghi(ctx, p)
		if e != nil {
			return e
		}
		out, e = repo.docConSo(ctx, id)
		return e
	})
	return
}
func (s *Service) Sua(ctx context.Context, nguoi, id int64, p YeuCau) (out ConSo, err error) {
	err = authz.Run(ctx, s.pool, nguoi, SuaSo, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		e := repo.khoaSo(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSupplyDayEntryNotFound}
		}
		if e != nil {
			return e
		}
		if e = vongdoi.CoVet(ctx, tx, p.Reason, func() error { return repo.sua(ctx, id, p.Measure) }); e != nil {
			return e
		}
		out, e = repo.docConSo(ctx, id)
		return e
	})
	return
}
func (s *Service) Doc(ctx context.Context, nguoi int64) (out []Thu, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out, e = newRepository(tx).doc(ctx, 0, moc)
		return e
	})
	return
}
func (s *Service) DocChiTiet(ctx context.Context, nguoi, id int64) (out ChiTiet, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out.Thu, e = repo.docThu(ctx, id, moc)
		if e != nil {
			return e
		}
		out.Entries, e = repo.docSo(ctx, id, 0)
		return e
	})
	return
}

// DatTiLe chỉ ghi tỉ lệ; vết chung giữ người đặt, lúc sửa và lý do (I-025, I-018).
func (s *Service) DatTiLe(ctx context.Context, nguoi, id int64, ratio, reason string) (out Thu, err error) {
	err = authz.Run(ctx, s.pool, nguoi, DatTiLe, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		_, e := repo.khoaThu(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSupplyItemNotFound}
		}
		if e != nil {
			return e
		}
		if e = vongdoi.CoVet(ctx, tx, reason, func() error { return repo.datTiLe(ctx, id, ratio) }); e != nil {
			return e
		}
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out, e = repo.docThu(ctx, id, moc)
		return e
	})
	return
}

// DatSoNgay ghi số ngày muốn đủ; nil đặt lại về mặc định, có vết chung (I-018).
func (s *Service) DatSoNgay(ctx context.Context, nguoi, id int64, targetDays *int32, reason string) (out Thu, err error) {
	err = authz.Run(ctx, s.pool, nguoi, DatSoNgay, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		_, e := repo.khoaThu(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSupplyItemNotFound}
		}
		if e != nil {
			return e
		}
		if e = vongdoi.CoVet(ctx, tx, reason, func() error { return repo.datSoNgay(ctx, id, targetDays) }); e != nil {
			return e
		}
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		out, e = repo.docThu(ctx, id, moc)
		return e
	})
	return
}

// ThuCanKiem chỉ đưa tên và đơn vị tới POS, không đưa các con số của kho.
type ThuCanKiem struct {
	ID           int64   `json:"supply_item_id"`
	Name         string  `json:"name"`
	PurchaseUnit *string `json:"purchase_unit"`
}
type NhacKiemTra struct {
	ReadAt time.Time    `json:"read_at"`
	Items  []ThuCanKiem `json:"items"`
}

func (s *Service) DocNhacKiemTra(ctx context.Context, nguoi int64) (out NhacKiemTra, err error) {
	out.Items = make([]ThuCanKiem, 0)
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedCounterOrOwner, func(tx pgx.Tx) error {
		// Mốc thực của database trong cùng giao dịch kiểm quyền, không dùng đồng hồ giả của ngày bán.
		if e := tx.QueryRow(ctx, "SELECT now()").Scan(&out.ReadAt); e != nil {
			return e
		}
		moc, e := ngayban.DongHo(ctx, tx)
		if e != nil {
			return e
		}
		items, e := newRepository(tx).doc(ctx, 0, moc)
		if e != nil {
			return e
		}
		for _, item := range items {
			if item.CheckReminder {
				out.Items = append(out.Items, ThuCanKiem{ID: item.ID, Name: item.Name, PurchaseUnit: item.PurchaseUnit})
			}
		}
		return nil
	})
	return
}
