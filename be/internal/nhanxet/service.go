// Package nhanxet giữ nhận xét của một phiên bàn (T-521, ADR-168): sao của khách theo mã phiên và khoá máy, chữ của người
// quán, ẩn có lý do của chủ quán, và hai cửa đọc. Tách khỏi package phien (đường tính tiền) vì nhận xét không chạm hoá đơn,
// két hay đối soát (ADR-168 điểm 1). Hạn nhận dòng mới là MỘT hàm — conHan — cho cả cửa khách lẫn cửa người quán.
package nhanxet

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ChamSao  = authz.Door{Code: "nhanxet/cham_sao", Need: authz.NeedPublic}
	GhiChuDo = authz.Door{Code: "nhanxet/ghi_chu", Need: authz.NeedPerson}
	AnSao    = authz.Door{Code: "nhanxet/an_sao", Need: authz.NeedOwner}
	AnGhiChu = authz.Door{Code: "nhanxet/an_ghi_chu", Need: authz.NeedOwner}
)

// LuotSao là lượt hiện hành trả cho khách: không id, không khoá máy, không phiên.
type LuotSao struct {
	Stars     int       `json:"stars"`
	CreatedAt time.Time `json:"created_at"`
}
type TrangThaiSao struct {
	CanRate bool `json:"can_rate"`
	MyStars *int `json:"my_stars"`
}
type SaoDoc struct {
	ID               int64      `json:"table_session_rating_id"`
	Stars            int        `json:"stars"`
	CreatedAt        time.Time  `json:"created_at"`
	HiddenAt         *time.Time `json:"hidden_at"`
	HiddenByPersonID *int64     `json:"hidden_by_person_id"`
	HiddenReason     *string    `json:"hidden_reason"`
}
type GhiChu struct {
	ID               int64      `json:"table_session_note_id"`
	TableSessionID   int64      `json:"table_session_id"`
	PersonID         int64      `json:"person_id"`
	PersonName       string     `json:"person_name"`
	Body             string     `json:"body"`
	CreatedAt        time.Time  `json:"created_at"`
	HiddenAt         *time.Time `json:"hidden_at"`
	HiddenByPersonID *int64     `json:"hidden_by_person_id"`
	HiddenReason     *string    `json:"hidden_reason"`
}
type NhanXetNgay struct {
	SaleDate string          `json:"sale_date"`
	ReadAt   time.Time       `json:"read_at"`
	Sessions json.RawMessage `json:"sessions"`
}
type GhiChuCuaToi struct {
	SaleDate string          `json:"sale_date"`
	ReadAt   time.Time       `json:"read_at"`
	Notes    json.RawMessage `json:"notes"`
}

type YeuCauCham struct {
	RatingRef *string `json:"rating_ref"`
	DeviceKey *string `json:"device_key"`
	Stars     *int    `json:"stars"`
}
type YeuCauGhi struct {
	Body *string `json:"body"`
}
type YeuCauAn struct {
	Reason *string `json:"reason"`
}

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

var (
	hinhMa  = regexp.MustCompile(`^[0-9a-f]{32}$`)
	hinhMay = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

	khongPhien = apierr.Error{Code: apierr.CodeTableSessionNotFound}
	hetHan     = apierr.Error{Code: apierr.CodeTableSessionFeedbackClosed}
)

func MaCham(raw string) error {
	if !hinhMa.MatchString(raw) {
		return invalid("rating_ref")
	}
	return nil
}

func KhoaMay(raw string) error {
	if !hinhMay.MatchString(raw) {
		return invalid("device_key")
	}
	return nil
}

// chu kiểm chữ người gõ: 1…500 ký tự, có ký tự khác khoảng trắng (ADR-155).
func chu(p *string, field string) error {
	if p == nil || !utf8.ValidString(*p) || strings.TrimSpace(*p) == "" || utf8.RuneCountInString(*p) > 500 {
		return invalid(field)
	}
	return nil
}

// ngay đọc sale_date tuỳ chọn: rỗng là ngày bán hiện tại (nil, database quyết), khác rỗng phải là YYYY-MM-DD.
func ngay(raw string) (*string, error) {
	if raw == "" {
		return nil, nil
	}
	d, err := time.Parse("2006-01-02", raw)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != raw {
		return nil, invalid("sale_date")
	}
	return &raw, nil
}

func ngayHoi(ctx context.Context, tx pgx.Tx, hoi *string) (string, error) {
	if hoi != nil {
		return *hoi, nil
	}
	bayGio, err := ngayban.DongHo(ctx, tx)
	if err != nil {
		return "", err
	}
	return newRepository(tx).ngay(ctx, bayGio)
}

// conHan là hàm hạn DUY NHẤT (ADR-168 điểm 5): nhận khi phiên chưa đóng, hoặc đã đóng mà ngày bán lúc mở phiên bằng ngày
// bán hiện tại. Giờ hiện tại là đồng hồ giao dịch của database (ngayban.DongHo), quy ngày bằng múi giờ kết nối của quán.
// Phiên không có trả table_session_not_found.
func conHan(ctx context.Context, tx pgx.Tx, phienID int64) (bool, error) {
	bayGio, err := ngayban.DongHo(ctx, tx)
	if err != nil {
		return false, err
	}
	dong, cungNgay, err := newRepository(tx).han(ctx, phienID, bayGio)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, khongPhien
	}
	if err != nil {
		return false, err
	}
	return !dong || cungNgay, nil
}

func phienTheoMa(ctx context.Context, tx pgx.Tx, ref string) (int64, error) {
	id, err := newRepository(tx).phienTheoMa(ctx, ref)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, khongPhien
	}
	return id, err
}

// Cham: hình → mã phiên → hạn → khoá theo (phiên, máy) → thay lượt hiện hành (kể cả lượt đã ẩn) → thêm lượt mới, một
// giao dịch (ADR-168 điểm 3 · 8). Khoá giữ hai lần chấm cùng máy nối đuôi nhau, nên chỉ mục một lượt hiện hành không bị đua.
func (s *Service) Cham(ctx context.Context, p YeuCauCham) (out LuotSao, err error) {
	if p.RatingRef == nil || MaCham(*p.RatingRef) != nil {
		return out, invalid("rating_ref")
	}
	if p.DeviceKey == nil || KhoaMay(*p.DeviceKey) != nil {
		return out, invalid("device_key")
	}
	if p.Stars == nil || *p.Stars < 1 || *p.Stars > 5 {
		return out, invalid("stars")
	}
	err = authz.RunAs(ctx, s.pool, authz.Caller{}, ChamSao, func(tx pgx.Tx, _ authz.Granted) error {
		phienID, e := phienTheoMa(ctx, tx, *p.RatingRef)
		if e != nil {
			return e
		}
		han, e := conHan(ctx, tx, phienID)
		if e != nil {
			return e
		}
		if !han {
			return hetHan
		}
		r := newRepository(tx)
		if e = r.khoaMay(ctx, phienID, *p.DeviceKey); e != nil {
			return e
		}
		if e = r.khaiLyDo(ctx, ChamSao.Code); e != nil {
			return e
		}
		if _, e = r.thay(ctx, phienID, *p.DeviceKey); e != nil {
			return e
		}
		out, e = r.cham(ctx, phienID, *p.DeviceKey, *p.Stars)
		return e
	})
	return
}

// TrangThai: còn hạn theo cùng hàm của cửa chấm, và sao hiện hành của chính máy hỏi.
func (s *Service) TrangThai(ctx context.Context, ref, may string) (out TrangThaiSao, err error) {
	if err = MaCham(ref); err != nil {
		return
	}
	if err = KhoaMay(may); err != nil {
		return
	}
	err = authz.ReadAs(ctx, s.pool, authz.Caller{}, authz.NeedPublic, func(tx pgx.Tx, _ authz.Granted) error {
		phienID, e := phienTheoMa(ctx, tx, ref)
		if e != nil {
			return e
		}
		if out.CanRate, e = conHan(ctx, tx, phienID); e != nil {
			return e
		}
		sao, e := newRepository(tx).saoCuaMay(ctx, phienID, may)
		if e == nil && sao > 0 {
			n := int(sao)
			out.MyStars = &n
		}
		return e
	})
	return
}

// Ghi: hình → quyền (người của quán có thật) → phiên có → hạn (cùng hàm với cửa chấm) → thêm; người viết là người của
// phiên đăng nhập (cột mặc định actor_person_id).
func (s *Service) Ghi(ctx context.Context, personID, phienID int64, p YeuCauGhi) (out GhiChu, err error) {
	if err = chu(p.Body, "body"); err != nil {
		return
	}
	err = authz.Run(ctx, s.pool, personID, GhiChuDo, func(tx pgx.Tx) error {
		han, e := conHan(ctx, tx, phienID)
		if e != nil {
			return e
		}
		if !han {
			return hetHan
		}
		r := newRepository(tx)
		id, e := r.ghi(ctx, phienID, *p.Body)
		if e != nil {
			return e
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}

// AnSao · AnGhiChu: hình → quyền chủ quán → dòng có (khoá dòng) → chưa ẩn → UPDATE có vết, lý do vết là mã cửa. Không hạn.
func (s *Service) AnSao(ctx context.Context, personID, id int64, p YeuCauAn) (out SaoDoc, err error) {
	if err = chu(p.Reason, "reason"); err != nil {
		return
	}
	err = authz.Run(ctx, s.pool, personID, AnSao, func(tx pgx.Tx) error {
		r := newRepository(tx)
		daAn, e := r.trangThaiSao(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeTableSessionRatingNotFound}
		}
		if e != nil {
			return e
		}
		if daAn {
			return apierr.Error{Code: apierr.CodeTableSessionRatingAlreadyHidden}
		}
		if e = r.khaiLyDo(ctx, AnSao.Code); e != nil {
			return e
		}
		if _, e = r.anSao(ctx, id, *p.Reason); e != nil {
			return e
		}
		out, e = r.sao(ctx, id)
		return e
	})
	return
}

func (s *Service) AnGhiChu(ctx context.Context, personID, id int64, p YeuCauAn) (out GhiChu, err error) {
	if err = chu(p.Reason, "reason"); err != nil {
		return
	}
	err = authz.Run(ctx, s.pool, personID, AnGhiChu, func(tx pgx.Tx) error {
		r := newRepository(tx)
		daAn, e := r.trangThaiGhiChu(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeTableSessionNoteNotFound}
		}
		if e != nil {
			return e
		}
		if daAn {
			return apierr.Error{Code: apierr.CodeTableSessionNoteAlreadyHidden}
		}
		if e = r.khaiLyDo(ctx, AnGhiChu.Code); e != nil {
			return e
		}
		if _, e = r.anGhiChu(ctx, id, *p.Reason); e != nil {
			return e
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	return
}

// Doc: lớp quay_hoac_chu_quan; chủ quán thấy cả dòng đã ẩn (ADR-168 điểm 7).
func (s *Service) Doc(ctx context.Context, personID int64, saleDate string) (out NhanXetNgay, err error) {
	hoi, err := ngay(saleDate)
	if err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, personID, authz.NeedCounterOrOwner, func(tx pgx.Tx) error {
		d, e := ngayHoi(ctx, tx, hoi)
		if e != nil {
			return e
		}
		r := newRepository(tx)
		chuQuan, e := r.laChu(ctx, personID)
		if e != nil {
			return e
		}
		out, e = r.doc(ctx, d, chuQuan)
		return e
	})
	return
}

// CuaToi: lớp nguoi_quan; chỉ ghi chú chưa ẩn của chính người đọc.
func (s *Service) CuaToi(ctx context.Context, personID int64, saleDate string) (out GhiChuCuaToi, err error) {
	hoi, err := ngay(saleDate)
	if err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, personID, authz.NeedPerson, func(tx pgx.Tx) error {
		d, e := ngayHoi(ctx, tx, hoi)
		if e != nil {
			return e
		}
		out, e = newRepository(tx).cuaToi(ctx, d, personID)
		return e
	})
	return
}
