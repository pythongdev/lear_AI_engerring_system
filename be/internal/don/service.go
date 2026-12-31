// Package don giữ một cửa tạo lượt gọi cho mọi kênh, và các cửa duyệt, từ chối, huỷ, rời quán, nhả hẹn.
package don

import (
	"context"
	"errors"
	"regexp"
	"slices"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ban"
	"banhcuon/be/internal/gia"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhandon"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/platform/realtime"
	"banhcuon/be/internal/sanxuat"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

var TaoLuotGoi = authz.Door{Code: "don/tao_luot_goi", Need: authz.NeedCounterOrCustomer}
var DanhDauGap = authz.Door{Code: "don/danh_dau_gap", Need: authz.NeedCounterOrOwner}
var BoGap = authz.Door{Code: "don/bo_gap", Need: authz.NeedCounterOrOwner}
var DocDanhSachGoiLai = authz.Door{Code: "don/doc_goi_lai", Need: authz.NeedCounterOrOwner}
var DaGoi = authz.Door{Code: "don/da_goi", Need: authz.NeedCounterOrOwner}
var Duyet = authz.Door{Code: "don/duyet", Need: authz.NeedCounterOrOwner}
var NeededAt = authz.Door{Code: "don/needed_at", Need: authz.NeedCounterOrOwner}
var TuChoi = authz.Door{Code: "don/tu_choi", Need: authz.NeedCounterOrOwner}
var Huy = authz.Door{Code: "don/huy", Need: authz.NeedCounter}
var RoiQuan = authz.Door{Code: "don/roi_quan", Need: authz.NeedCounter}

// Bớt món và đổi dấu gói mang về cùng lớp với huỷ đơn: chỉ người đang đứng quầy (ADR-191 điểm 5, 9).
var BotMon = authz.Door{Code: "don/bot_mon", Need: authz.NeedCounter}
var MangVe = authz.Door{Code: "don/mang_ve", Need: authz.NeedCounter}

// Chuyển đơn đặt trước vào bàn cũng là huỷ một đơn, nên cùng lớp (ADR-192 điểm 1).
var VaoBan = authz.Door{Code: "don/vao_ban", Need: authz.NeedCounter}
var NhaHen = authz.Door{Code: "don/nha_hen", Need: authz.NeedCounterOrOwner}

const (
	thoiGianNhacDau = 20 * time.Minute
	thoiGianNhacSau = 10 * time.Minute
)

// DongHo trả now() của chính giao dịch; chỉ test thay nó.
var DongHo func(context.Context, pgx.Tx) (time.Time, error) = func(ctx context.Context, tx pgx.Tx) (time.Time, error) {
	return newRepository(tx).dongHo(ctx)
}

type DongGoi struct {
	gia.DongYeuCau
	IsTakeaway bool `json:"is_takeaway"`
}
type YeuCauTaiQuay struct {
	SubmissionCode string    `json:"submission_code"`
	DiningTableID  int64     `json:"dining_table_id"`
	Lines          []DongGoi `json:"lines"`
	kenh           string    `json:"-"`
	ngoaiBan       *LienHe   `json:"-"`
}
type DaTao struct {
	LienHe         LienHe     `json:"-"`
	SalesOrderID   int64      `json:"sales_order_id"`
	TableSessionID int64      `json:"table_session_id"`
	DiningTableID  int64      `json:"dining_table_id"`
	ChannelCode    string     `json:"channel_code"`
	Status         string     `json:"status"`
	TotalVnd       int64      `json:"total_vnd"`
	Lines          []gia.Dong `json:"lines"`
}

type LienHe struct {
	HandoverCode     string     `json:"handover_code"`
	CustomerPhone    string     `json:"customer_phone"`
	DeliveryAddress  *string    `json:"delivery_address"`
	CustomerNeededAt *time.Time `json:"customer_needed_at"`
	CustomerName     *string    `json:"customer_name"`
	ContactNote      *string    `json:"contact_note"`
}

type DonMangDi struct {
	SalesOrderID int64      `json:"sales_order_id"`
	ChannelCode  string     `json:"channel_code"`
	Status       string     `json:"status"`
	TotalVnd     int64      `json:"total_vnd"`
	Lines        []gia.Dong `json:"lines"`
	LienHe
}

type NhacHen struct {
	SalesOrderID     int64       `json:"sales_order_id"`
	CustomerNeededAt time.Time   `json:"customer_needed_at"`
	Status           string      `json:"status"`
	RemindAt         []time.Time `json:"remind_at"`
	DueReminders     []int       `json:"due_reminders"`
}

type OrderUrgency struct {
	SalesOrderID int64      `json:"sales_order_id"`
	UrgentSince  *time.Time `json:"urgent_since"`
}

type DaDoiGioHen struct {
	SalesOrderID     int64     `json:"sales_order_id"`
	CustomerNeededAt time.Time `json:"customer_needed_at"`
}

var submissionPattern = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

type Service struct {
	pool       *pgxpool.Pool
	visibility realtime.Visibility
	boGioBan   bool
}

type OrderCallbackEntry struct {
	SalesOrderID     int64      `json:"sales_order_id"`
	ChannelCode      string     `json:"channel_code"`
	CancelKind       string     `json:"cancel_kind"`
	ListedAt         time.Time  `json:"listed_at"`
	CustomerPhone    string     `json:"customer_phone"`
	CustomerName     *string    `json:"customer_name"`
	CustomerNeededAt *time.Time `json:"customer_needed_at"`
}

type OrderCallback struct {
	SalesOrderID     int64     `json:"sales_order_id"`
	CancelKind       string    `json:"cancel_kind"`
	ListedAt         time.Time `json:"listed_at"`
	CalledAt         time.Time `json:"called_at"`
	CalledByPersonID int64     `json:"called_by_person_id"`
	CallOutcome      string    `json:"call_outcome"`
}

func NewService(pool *pgxpool.Pool, visibility realtime.Visibility) *Service {
	return &Service{pool: pool, visibility: visibility}
}

func (s *Service) WithBoGioBan(bo bool) *Service {
	s.boGioBan = bo
	return s
}

// DanhSachGoiLai đọc mọi mục còn chờ, không giới hạn theo ngày bán.
func (s *Service) DanhSachGoiLai(ctx context.Context, personID int64) ([]OrderCallbackEntry, error) {
	out := make([]OrderCallbackEntry, 0)
	err := authz.ReadDoor(ctx, s.pool, personID, DocDanhSachGoiLai, func(tx pgx.Tx) error {
		rows, err := newRepository(tx).docDanhSachGoiLai(ctx)
		if err != nil {
			return err
		}
		out = rows
		return nil
	})
	return out, err
}

// GhiDaGoi giữ nguyên người, giờ và kết quả của lần gọi đầu tiên.
func (s *Service) GhiDaGoi(ctx context.Context, personID, salesOrderID int64, outcome string) (OrderCallback, error) {
	if outcome != "reached" && outcome != "no_answer" {
		return OrderCallback{}, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "outcome"}
	}
	var out OrderCallback
	err := authz.RunAs(ctx, s.pool, authz.Caller{PersonID: personID}, DaGoi, func(tx pgx.Tx, g authz.Granted) error {
		repo := newRepository(tx)
		row, err := repo.daGoiKhoa(ctx, salesOrderID)
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeOrderCallbackNotFound}
		}
		if err != nil {
			return err
		}
		if row.CalledAt.Valid {
			out = OrderCallback{
				SalesOrderID: row.SalesOrderID, CancelKind: row.CancelKind, ListedAt: row.ListedAt.Time,
				CalledAt: row.CalledAt.Time, CalledByPersonID: row.CalledByPersonID.Int64, CallOutcome: row.CallOutcome.String,
			}
			return nil
		}
		at, err := repo.dongHoGoiLai(ctx)
		if err != nil {
			return err
		}
		var called OrderCallback
		err = vongdoi.CoVet(ctx, tx, DaGoi.Code+": đánh dấu đã gọi", func() error {
			called, err = repo.daGoiGhi(ctx, row.ID, g.PersonID, outcome, at)
			return err
		})
		if err != nil {
			return err
		}
		out = called
		return nil
	})
	return out, err
}

func Tao(ctx context.Context, pool *pgxpool.Pool, personID int64, yc YeuCauTaiQuay) (DaTao, error) {
	out, _, err := NewService(pool, nil).Tao(ctx, authz.Caller{PersonID: personID}, yc)
	return out, err
}

// Chỉ hai tranh chấp đã biết chạy lại cả giao dịch; không che lỗi database khác.
func canThuLai(err error) bool {
	var pg *pgconn.PgError
	return errors.As(err, &pg) && (pg.ConstraintName == "table_session_member_one_unpaid_session_key" || pg.ConstraintName == "sales_order_submission_code_key")
}

// phienCuaBan khoá phiên đang mở của bàn, hoặc mở phiên mới ở bàn trống; bàn chờ dọn bị từ chối.
func phienCuaBan(ctx context.Context, tx pgx.Tx, tableID int64) (int64, string, error) {
	repo := newRepository(tx)
	if _, err := ban.Doc(ctx, tx, tableID); err != nil {
		return 0, "", err
	}
	id, status, err := repo.khoaPhien(ctx, tableID)
	if !errors.Is(err, pgx.ErrNoRows) {
		return id, status, err
	}
	b, err := ban.Doc(ctx, tx, tableID)
	if err != nil {
		return 0, "", err
	}
	if b.State == "needs_cleaning" {
		return 0, "", apierr.Error{Code: apierr.CodeDiningTableNeedsCleaning}
	}
	// Không dùng kết quả kiểm phiên để chặn. Khoá duy nhất quyết tranh chấp tạo đầu.
	if id, err = repo.themPhien(ctx); err != nil {
		return 0, "", err
	}
	return id, "open", repo.themBan(ctx, id, tableID)
}

// Tao chạy cửa tạo lượt gọi; replay = true khi cùng dấu đã ghi cùng nội dung.
func (s *Service) Tao(ctx context.Context, caller authz.Caller, yc YeuCauTaiQuay) (DaTao, bool, error) {
	if !submissionPattern.MatchString(yc.SubmissionCode) {
		return DaTao{}, false, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "submission_code"}
	}
	if yc.ngoaiBan == nil && caller.QRCode == "" && yc.DiningTableID <= 0 {
		return DaTao{}, false, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "dining_table_id"}
	}
	var out DaTao
	var replay bool
	var err error
	for attempt := 0; attempt < 4; attempt++ {
		out = DaTao{}
		replay = false
		err = authz.RunAs(ctx, s.pool, caller, TaoLuotGoi, func(tx pgx.Tx, g authz.Granted) error {
			repo := newRepository(tx)
			// Đường QR kiểm mã trước dấu cả khi người đứng quầy gọi đường này.
			seat := g.Seat
			if caller.QRCode != "" && seat.QRCodeID == 0 {
				var err error
				seat, err = authz.CurrentTable(ctx, tx, caller.QRCode)
				if err != nil {
					return err
				}
			}
			saved, code, takeaways, err := repo.docDon(ctx, yc.SubmissionCode)
			if err == nil {
				same := saved.ChannelCode == "staff_pos" && saved.DiningTableID == yc.DiningTableID
				if caller.QRCode != "" {
					same = saved.ChannelCode == "qr_table" && code == caller.QRCode
				}
				if yc.ngoaiBan != nil {
					same = saved.ChannelCode == yc.kenh && cungLienHe(saved.LienHe, *yc.ngoaiBan)
				}
				if !same || !cungDong(saved.Lines, takeaways, yc.Lines) {
					return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
				}
				out = saved
				replay = true
				return nil
			}
			if !errors.Is(err, pgx.ErrNoRows) {
				return err
			}
			tableID := yc.DiningTableID
			var qrID *int64
			channel := "staff_pos"
			if caller.QRCode != "" {
				tableID = seat.DiningTableID
				qrID = &seat.QRCodeID
				channel = "qr_table"
			}
			if yc.ngoaiBan != nil {
				channel = yc.kenh
			}
			if err := s.xetNhanDon(ctx, tx, channel); err != nil {
				return err
			}
			var sessionID int64
			var sessionStatus string
			if yc.ngoaiBan == nil {
				if sessionID, sessionStatus, err = phienCuaBan(ctx, tx, tableID); err != nil {
					return err
				}
			}
			lines := make([]gia.DongYeuCau, len(yc.Lines))
			for i, d := range yc.Lines {
				lines[i] = d.DongYeuCau
			}
			kq, err := gia.Tinh(ctx, tx, lines)
			if err != nil {
				return err
			}
			status, err := vongdoi.TrangThaiDauDon(channel)
			if err != nil {
				return err
			}
			var lh LienHe
			if yc.ngoaiBan != nil {
				lh = *yc.ngoaiBan
			}
			var customerID int64
			if caller.Online && caller.CustomerToken != "" {
				var e error
				customerID, _, e = authz.CustomerSession(ctx, tx, caller.CustomerToken)
				if e != nil {
					var ae apierr.Error
					if errors.As(e, &ae) && ae.Code == apierr.CodeUnauthenticated {
						customerID = 0
					} else {
						return e
					}
				}
			}
			if out.SalesOrderID, err = repo.themDon(ctx, channel, status, sessionID, tableID, yc.SubmissionCode, qrID, lh, customerID); err != nil {
				return err
			}
			for index, d := range kq.Lines {
				var takeaway *bool
				if yc.ngoaiBan == nil {
					takeaway = &yc.Lines[index].IsTakeaway
				}
				if err := repo.ghiDong(ctx, out.SalesOrderID, d, takeaway, pgtype.Timestamptz{}); err != nil {
					return err
				}
			}
			if (status == "confirmed" && sessionStatus == "open") || sessionStatus == "awaiting_payment" {
				if err := vongdoi.ChuyenPhien(ctx, tx, sessionID, "serving"); err != nil {
					return err
				}
			}
			noNgay := status == "confirmed"
			if channel == "phone_preorder" {
				moc, err := DongHo(ctx, tx)
				if err != nil {
					return err
				}
				noNgay = !lh.CustomerNeededAt.Add(-thoiGianNhacDau).After(moc)
			}
			if noNgay {
				if err := sanxuat.NoDon(ctx, tx, out.SalesOrderID); err != nil {
					return err
				}
			}
			out, _, _, err = repo.docDon(ctx, yc.SubmissionCode)
			return err
		})
		var blind blindDetected
		if errors.As(err, &blind) {
			// Giao dịch đơn đã lùi: không giữ kết nối của nó khi mở giao dịch riêng.
			// Cửa vẫn kiểm lại đúng caller; chỉ cửa ghi_mu sở hữu INSERT, máy không đứng tên người khai.
			for retry := 0; retry < 4; retry++ {
				err = authz.RunAs(ctx, s.pool, caller, TaoLuotGoi, func(tx pgx.Tx, _ authz.Granted) error {
					_, err := nhandon.GhiMu(ctx, tx, blind.since, 0)
					if errors.Is(err, pgx.ErrNoRows) {
						return nil
					}
					return err
				})
				var pg *pgconn.PgError
				if !errors.As(err, &pg) || pg.ConstraintName != "shop_blind_spell_one_at_a_time_excl" {
					break
				}
			}
			if err == nil {
				err = apierr.Error{Code: apierr.CodeShopNotSeeingOrders}
			}
			break
		}
		if !canThuLai(err) {
			break
		}
	}
	if err != nil {
		return DaTao{}, false, err
	}
	return out, replay, nil
}

// Giờ bán theo master_plan/shop-facts.md §1, giữ trong be/internal/ngayban/sql/ngoai_gio.sql.
type blindDetected struct{ since time.Time }

func (b blindDetected) Error() string { return "shop_not_seeing_orders" }

func (s *Service) xetNhanDon(ctx context.Context, tx pgx.Tx, kenh string) error {
	moc, err := DongHo(ctx, tx)
	if err != nil {
		return err
	}
	repo := newRepository(tx)
	biChan, err := repo.tamDung(ctx, moc)
	if err != nil {
		return err
	}
	if biChan {
		return apierr.Error{Code: apierr.CodeOrderIntakePaused}
	}
	if !s.boGioBan {
		if biChan, err = ngayban.NgoaiGio(ctx, tx, moc); err != nil {
			return err
		}
		if biChan {
			return apierr.Error{Code: apierr.CodeOutsideSellingHours}
		}
	}
	if kenh == "delivery" || kenh == "pickup" || kenh == "qr_table" {
		if s.visibility == nil {
			return apierr.Error{Code: apierr.CodeInternalError}
		}
		if seeing, since := s.visibility.Seeing(); !seeing {
			return blindDetected{since: since}
		}
		if biChan, err = repo.quanMu(ctx, moc); err != nil {
			return err
		}
		if biChan {
			return apierr.Error{Code: apierr.CodeShopNotSeeingOrders}
		}
	}
	return nil
}

func cungDong(saved []gia.Dong, takeaways []bool, requested []DongGoi) bool {
	if len(saved) != len(requested) || len(takeaways) != len(saved) {
		return false
	}
	for i, d := range saved {
		r := requested[i]
		if d.MenuItemID != r.MenuItemID || d.MenuComboID != r.MenuComboID || d.Quantity != r.Quantity ||
			takeaways[i] != r.IsTakeaway || !cungLuaChon(d.Options, r.OptionIDs) || len(d.Portions) != len(r.Portions) {
			return false
		}
		// Suất con ghi theo thứ tự gửi, đọc lại theo thứ tự ghi (ADR-117).
		for j, p := range d.Portions {
			q := r.Portions[j]
			if p.MenuItemID != q.MenuItemID || p.Quantity != q.Quantity || !cungLuaChon(p.Options, q.OptionIDs) {
				return false
			}
		}
	}
	return true
}

func cungLuaChon(saved []gia.LuaChon, requested []int64) bool {
	a := make([]int64, len(saved))
	for j, o := range saved {
		a[j] = o.MenuOptionID
	}
	b := slices.Clone(requested)
	slices.Sort(a)
	slices.Sort(b)
	return slices.Equal(slices.Compact(a), slices.Compact(b))
}

func cungChu(a, b *string) bool { return (a == nil && b == nil) || (a != nil && b != nil && *a == *b) }
func cungLienHe(a, b LienHe) bool {
	cungMoc := a.CustomerNeededAt == nil && b.CustomerNeededAt == nil ||
		a.CustomerNeededAt != nil && b.CustomerNeededAt != nil && a.CustomerNeededAt.Equal(*b.CustomerNeededAt)
	return a.HandoverCode == b.HandoverCode && a.CustomerPhone == b.CustomerPhone &&
		cungChu(a.DeliveryAddress, b.DeliveryAddress) && cungChu(a.CustomerName, b.CustomerName) &&
		cungChu(a.ContactNote, b.ContactNote) && cungMoc
}

// Chuyen chạy cửa duyệt (tuChoi = false) hoặc từ chối một đơn chờ duyệt. Trả trạng thái đơn sau cửa
// và phiên của đơn (nil với đơn ngoài bàn).
func (s *Service) Chuyen(ctx context.Context, nguoi int64, id int64, tuChoi bool) (string, *int64, *string, error) {
	door, den := Duyet, "confirmed"
	if tuChoi {
		door, den = TuChoi, "cancelled"
	}
	var sessionID *int64
	var sessionStatus *string
	err := authz.Run(ctx, s.pool, nguoi, door, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		var err error
		if sessionID, err = repo.docPhienDon(ctx, tuChoi, id); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return apierr.Error{Code: apierr.CodeSalesOrderNotFound}
			}
			return err
		}
		if sessionID != nil {
			st, err := repo.khoaPhienDon(ctx, tuChoi, *sessionID)
			if err != nil {
				return err
			}
			sessionStatus = &st
		}
		status := ""
		var channelCode string
		var customerNeededAt *time.Time
		if tuChoi {
			status, err = repo.khoaDon(ctx, true, id)
		} else {
			var don duyetDon
			don, err = repo.duyetKhoaDon(ctx, id)
			status, channelCode = don.status, don.channelCode
			if don.customerNeededAt.Valid {
				can := don.customerNeededAt.Time
				customerNeededAt = &can
			}
		}
		if err != nil {
			return err
		}
		// Từ chối chờ duyệt khác cửa huỷ một đơn đã xác nhận (P3-09/P3-10).
		if status != "pending_confirmation" {
			return apierr.Error{Code: apierr.CodeOrderTransitionNotAllowed}
		}
		tamGac := false
		if den == "confirmed" && (channelCode == "pickup" || channelCode == "delivery") && customerNeededAt != nil {
			moc, err := DongHo(ctx, tx)
			if err != nil {
				return err
			}
			tamGac = customerNeededAt.Add(-thoiGianNhacDau).After(moc)
		}
		if err := vongdoi.ChuyenDon(ctx, tx, id, den); err != nil {
			return err
		}
		if den == "confirmed" && sessionID != nil && sessionStatus != nil && *sessionStatus == "open" {
			if err := vongdoi.ChuyenPhien(ctx, tx, *sessionID, "serving"); err != nil {
				return err
			}
			*sessionStatus = "serving"
		}
		if den == "confirmed" && !tamGac {
			if err := sanxuat.NoDon(ctx, tx, id); err != nil {
				return err
			}
			den = "in_progress"
		}
		return nil
	})
	return den, sessionID, sessionStatus, err
}

// DoiGioHenDon đổi giờ cần hàng của đơn đã xác nhận nhưng chưa có việc trạm.
func (s *Service) DoiGioHenDon(ctx context.Context, nguoi, id int64, can time.Time) (DaDoiGioHen, error) {
	out := DaDoiGioHen{SalesOrderID: id, CustomerNeededAt: can}
	err := authz.Run(ctx, s.pool, nguoi, NeededAt, func(tx pgx.Tx) error {
		don, err := newRepository(tx).neededAtKhoaDon(ctx, id)
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSalesOrderNotFound}
		}
		if err != nil {
			return err
		}
		if don.status != "confirmed" || don.coViecTram ||
			(don.channelCode != "pickup" && don.channelCode != "delivery" && don.channelCode != "phone_preorder") {
			return apierr.Error{Code: apierr.CodeOrderTransitionNotAllowed}
		}
		return vongdoi.CoVet(ctx, tx, NeededAt.Code+": đổi giờ hẹn", func() error {
			return newRepository(tx).neededAtCapNhat(ctx, id, can)
		})
	})
	return out, err
}

// DanhDauGap chạy cửa gắn một dấu gấp sống vào đơn đủ điều kiện. Bấm lại giữ dấu đang sống.
func (s *Service) DanhDauGapDon(ctx context.Context, nguoi, id int64, reason string) (OrderUrgency, error) {
	out := OrderUrgency{SalesOrderID: id}
	err := authz.Run(ctx, s.pool, nguoi, DanhDauGap, func(tx pgx.Tx) error {
		r := newRepository(tx)
		status, err := r.danhDauGapKhoaDon(ctx, id)
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSalesOrderNotFound}
		}
		if err != nil {
			return err
		}
		markedAt, err := r.danhDauGapDocDau(ctx, id)
		if err == nil {
			out.UrgentSince = &markedAt
			return nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		if status != "confirmed" && status != "in_progress" {
			return apierr.Error{Code: apierr.CodeOrderTransitionNotAllowed}
		}
		markedAt, err = r.danhDauGapThemDau(ctx, id, reason, pgtype.Timestamptz{})
		if err == nil {
			out.UrgentSince = &markedAt
		}
		return err
	})
	return out, err
}

// BoGapDon khép dấu sống nếu có; đơn không gấp vẫn trả thành công mà không ghi.
func (s *Service) BoGapDon(ctx context.Context, nguoi, id int64) (OrderUrgency, error) {
	out := OrderUrgency{SalesOrderID: id}
	err := authz.Run(ctx, s.pool, nguoi, BoGap, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, err := r.boGapKhoaDon(ctx, id); errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeSalesOrderNotFound}
		} else if err != nil {
			return err
		}
		urgencyID, err := r.boGapDocDau(ctx, id)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return err
		}
		return vongdoi.CoVet(ctx, tx, BoGap.Code+": bỏ dấu gấp", func() error {
			return r.boGapCapNhat(ctx, urgencyID)
		})
	})
	return out, err
}

// HuyDon chạy cửa huỷ một đơn đã xác nhận, đang làm hoặc đã xong.
func (s *Service) HuyDon(ctx context.Context, nguoi int64, id int64) error {
	return authz.Run(ctx, s.pool, nguoi, Huy, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		phien, err := repo.huyDocPhien(ctx, id)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return apierr.Error{Code: apierr.CodeSalesOrderNotFound}
			}
			return err
		}
		if phien != nil {
			if _, err := repo.khoaPhienDon(ctx, false, *phien); err != nil {
				return err
			}
		}
		st, err := repo.khoaDon(ctx, false, id)
		if err != nil {
			return err
		}
		if st != "confirmed" && st != "in_progress" && st != "completed" {
			return apierr.Error{Code: apierr.CodeOrderTransitionNotAllowed}
		}
		return vongdoi.ChuyenDon(ctx, tx, id, "cancelled")
	})
}

// RoiQuanDon chạy cửa đơn giao rời quán.
func (s *Service) RoiQuanDon(ctx context.Context, nguoi int64, id int64) error {
	return authz.Run(ctx, s.pool, nguoi, RoiQuan, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		status, handover, err := repo.roiQuanKhoaDon(ctx, id)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return apierr.Error{Code: apierr.CodeSalesOrderNotFound}
			}
			return err
		}
		// Kiểm cặp chuyển đơn trước khi xét việc trạm.
		if err := vongdoi.KiemChuyenDon(status, "delivering", "", handover); err != nil {
			return err
		}
		viecs, err := repo.roiQuanKhoaViec(ctx, id)
		if err != nil {
			return err
		}
		// Kiểm hết việc đã khoá trước khi chuyển; một việc pending chặn cả đơn.
		for _, v := range viecs {
			if v.Status == "pending" {
				return apierr.Error{Code: apierr.CodeDeliveryJobsNotMade}
			}
		}
		for _, v := range viecs {
			if v.Status == "made" {
				if err := vongdoi.ChuyenViec(ctx, tx, v.ID, "served"); err != nil {
					return err
				}
			}
		}
		return vongdoi.ChuyenDon(ctx, tx, id, "delivering")
	})
}

// NhaHenDon chạy cửa nhả các đơn đặt trước đã tới lần nhắc đầu: nổ việc cho đơn còn confirmed.
func (s *Service) NhaHenDon(ctx context.Context, nguoi int64) ([]int64, error) {
	ids := make([]int64, 0)
	err := authz.Run(ctx, s.pool, nguoi, NhaHen, func(tx pgx.Tx) error {
		moc, err := DongHo(ctx, tx)
		if err != nil {
			return err
		}
		// Đọc hết các dòng bị khoá trước khi dùng lại kết nối để nổ đơn.
		dons, err := newRepository(tx).nhaHenKhoaDon(ctx, moc.Add(thoiGianNhacDau))
		if err != nil {
			return err
		}
		for _, d := range dons {
			if d.status == "confirmed" {
				ids = append(ids, d.id)
			}
		}
		for _, id := range ids {
			if err := sanxuat.NoDon(ctx, tx, id); err != nil {
				return err
			}
		}
		return nil
	})
	return ids, err
}

// DocNhacHen đọc các mốc nhắc của đơn đặt trước còn mở.
func (s *Service) DocNhacHen(ctx context.Context) ([]NhacHen, error) {
	preorders := make([]NhacHen, 0)
	// Đường đọc không kiểm quyền hay khai người; giao dịch chỉ để dùng cùng DongHo.
	err := postgres.InTx(ctx, s.pool, func(tx pgx.Tx) error {
		moc, err := DongHo(ctx, tx)
		if err != nil {
			return err
		}
		dons, err := newRepository(tx).nhacHen(ctx)
		if err != nil {
			return err
		}
		for _, n := range dons {
			n.RemindAt = make([]time.Time, 0, 2)
			n.DueReminders = make([]int, 0, 2)
			for _, truoc := range []time.Duration{thoiGianNhacDau, thoiGianNhacSau} {
				phut := int(truoc / time.Minute)
				nhac := n.CustomerNeededAt.Add(-truoc)
				n.RemindAt = append(n.RemindAt, nhac)
				if !nhac.After(moc) {
					n.DueReminders = append(n.DueReminders, phut)
				}
			}
			preorders = append(preorders, n)
		}
		return nil
	})
	return preorders, err
}
