// Package nhacnhanh giữ sổ câu nhắc nhanh của chủ quán và lượt gửi một câu tới mọi người làm (ADR-163, QLN-04).
// Tin của lượt gửi đi vào hộp tin qua cửa lồng hoptin/ghi, chủ duy nhất của INSERT station_message (ADR-137).
package nhacnhanh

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
	"banhcuon/be/internal/hoptin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	Them = authz.Door{Code: "nhacnhanh/them", Need: authz.NeedOwner}
	Sua  = authz.Door{Code: "nhacnhanh/sua", Need: authz.NeedOwner}
	An   = authz.Door{Code: "nhacnhanh/an", Need: authz.NeedOwner}
	Gui  = authz.Door{Code: "nhacnhanh/gui", Need: authz.NeedOwner}
)

var submissionPattern = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

type Cau struct {
	ID                int64     `json:"quick_reminder_id"`
	Body              string    `json:"body"`
	CreatedByPersonID int64     `json:"created_by_person_id"`
	CreatedAt         time.Time `json:"created_at"`
}
type DanhSach struct {
	Reminders []Cau     `json:"reminders"`
	ReadAt    time.Time `json:"read_at"`
}
type LuotGui struct {
	ID              int64        `json:"quick_reminder_send_id"`
	QuickReminderID int64        `json:"quick_reminder_id"`
	SubmissionCode  string       `json:"submission_code"`
	SentAt          time.Time    `json:"sent_at"`
	Messages        []hoptin.Tin `json:"messages"`
}
type YeuCauCau struct {
	Body *string `json:"body"`
}
type YeuCauGui struct {
	SubmissionCode string `json:"submission_code"`
}
type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

var khongCo = apierr.Error{Code: apierr.CodeQuickReminderNotFound}

// MaCau đọc mã câu trên đường dẫn: số nguyên dương.
func MaCau(raw string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, invalid("quick_reminder_id")
	}
	return id, nil
}
func kiemChu(p YeuCauCau) (string, error) {
	if p.Body == nil || !utf8.ValidString(*p.Body) || strings.TrimSpace(*p.Body) == "" || utf8.RuneCountInString(*p.Body) > 500 {
		return "", invalid("body")
	}
	return *p.Body, nil
}

func (s *Service) Doc(ctx context.Context, personID int64) (out DanhSach, err error) {
	err = authz.Read(ctx, s.pool, personID, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).doc(ctx)
		return e
	})
	return
}

func (s *Service) Them(ctx context.Context, personID int64, p YeuCauCau) (out Cau, err error) {
	body, err := kiemChu(p)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, personID, Them, func(tx pgx.Tx) error {
		r := newRepository(tx)
		id, e := r.them(ctx, body)
		if e != nil {
			return e
		}
		out, e = r.cau(ctx, id)
		return e
	})
	return
}

// Sua và An: hình → quyền → câu chưa ẩn → UPDATE có vết với lý do là mã cửa (ADR-163 điểm 1).
func (s *Service) Sua(ctx context.Context, personID, id int64, p YeuCauCau) (out Cau, err error) {
	body, err := kiemChu(p)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, personID, Sua, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khaiLyDo(ctx, Sua.Code); e != nil {
			return e
		}
		n, e := r.sua(ctx, id, body)
		if e != nil {
			return e
		}
		if n == 0 {
			return khongCo
		}
		out, e = r.cau(ctx, id)
		return e
	})
	return
}

func (s *Service) An(ctx context.Context, personID, id int64) (out Cau, err error) {
	err = authz.Run(ctx, s.pool, personID, An, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khaiLyDo(ctx, An.Code); e != nil {
			return e
		}
		n, e := r.an(ctx, id)
		if e != nil {
			return e
		}
		if n == 0 {
			return khongCo
		}
		out, e = r.cau(ctx, id)
		return e
	})
	return
}

// Gui: hình → quyền → dấu → câu chưa ẩn → một dòng lượt gửi và mỗi người làm một tin qua hoptin.Ghi (ADR-163 điểm 4).
// Tranh chấp khoá duy nhất của dấu (lượt hay tin) chạy lại cả giao dịch, tối đa bốn lần.
func (s *Service) Gui(ctx context.Context, personID, id int64, p YeuCauGui) (out LuotGui, replay bool, err error) {
	if !submissionPattern.MatchString(p.SubmissionCode) {
		return out, false, invalid("submission_code")
	}
	for attempt := 0; attempt < 4; attempt++ {
		replay = false
		err = authz.Run(ctx, s.pool, personID, Gui, func(tx pgx.Tx) error {
			r := newRepository(tx)
			cu, e := r.luotCu(ctx, p.SubmissionCode)
			if e == nil {
				if cu.QuickReminderID != id {
					return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
				}
				out, e = r.luot(ctx, cu.ID)
				replay = true
				return e
			}
			if !errors.Is(e, pgx.ErrNoRows) {
				return e
			}
			body, e := r.conHien(ctx, id)
			if errors.Is(e, pgx.ErrNoRows) {
				return khongCo
			}
			if e != nil {
				return e
			}
			luotID, e := r.themLuot(ctx, id, p.SubmissionCode)
			if e != nil {
				return e
			}
			nhan, e := r.nguoiNhan(ctx)
			if e != nil {
				return e
			}
			for _, nguoi := range nhan {
				ma := nguoi
				if _, e = hoptin.Ghi(ctx, tx, hoptin.YeuCau{SubmissionCode: p.SubmissionCode + ":" + strconv.FormatInt(nguoi, 10),
					RecipientID: &ma, WorkCode: "khac", Body: body}); e != nil {
					return e
				}
			}
			out, e = r.luot(ctx, luotID)
			return e
		})
		var pg *pgconn.PgError
		if !errors.As(err, &pg) || (pg.ConstraintName != "quick_reminder_send_submission_code_key" &&
			pg.ConstraintName != "station_message_submission_code_key") {
			return
		}
	}
	return
}
