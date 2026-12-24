// Package tingioden giữ tin giờ đến chủ quán gửi và người làm xác nhận; không ghi ô có đi làm (ADR-160, I-050).
package tingioden

import (
	"context"
	"errors"
	"regexp"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var Gui = authz.Door{Code: "tingioden/gui", Need: authz.NeedOwner}
var XacNhan = authz.Door{Code: "tingioden/xac_nhan", Need: authz.NeedPerson}
var submissionPattern = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

// gioQuan là múi giờ quán; giờ đến phải thuộc ngày làm theo múi này, như arrived_at của ô công (ADR-150 điểm 1).
var gioQuan = func() *time.Location {
	loc, err := time.LoadLocation("Asia/Ho_Chi_Minh")
	if err != nil {
		return time.FixedZone("ICT", 7*3600)
	}
	return loc
}()

type YeuCau struct {
	SubmissionCode string  `json:"submission_code"`
	WorkerPersonID int64   `json:"worker_person_id"`
	WorkDate       string  `json:"work_date"`
	ArriveAt       string  `json:"arrive_at"`
	LeaveAt        *string `json:"leave_at"`
}
type Tin struct {
	ID             int64      `json:"arrival_notice_id"`
	WorkerPersonID int64      `json:"worker_person_id"`
	WorkerName     string     `json:"worker_name"`
	WorkDate       string     `json:"work_date"`
	ArriveAt       time.Time  `json:"arrive_at"`
	LeaveAt        *time.Time `json:"leave_at"`
	SentByPersonID int64      `json:"sent_by_person_id"`
	SentAt         time.Time  `json:"sent_at"`
	ConfirmedAt    *time.Time `json:"confirmed_at"`
	ReplacedAt     *time.Time `json:"replaced_at"`
	ReminderCount  *int64     `json:"reminder_count"`
}
type Trang struct {
	Notices []Tin     `json:"arrival_notices"`
	ReadAt  time.Time `json:"read_at"`
}
type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }
func ngay(raw, field string) (time.Time, error) {
	d, err := time.Parse("2006-01-02", raw)
	if err != nil || len(raw) != 10 || d.Year() < 1 {
		return time.Time{}, invalid(field)
	}
	return d, nil
}

func cungGio(a, b *time.Time) bool {
	return (a == nil) == (b == nil) && (a == nil || a.Equal(*b))
}

// Gui: hình → quyền → dấu gửi lại → luật → thay tin hiệu lực cũ rồi thêm tin mới, cùng giao dịch (ADR-160 điểm 2 · 3).
func (s *Service) Gui(ctx context.Context, personID int64, p YeuCau) (out Tin, replay bool, err error) {
	if !submissionPattern.MatchString(p.SubmissionCode) {
		err = invalid("submission_code")
		return
	}
	if p.WorkerPersonID <= 0 {
		err = invalid("worker_person_id")
		return
	}
	date, e := ngay(p.WorkDate, "work_date")
	if e != nil {
		err = e
		return
	}
	arrive, e := time.Parse(time.RFC3339, p.ArriveAt)
	if e != nil {
		err = invalid("arrive_at")
		return
	}
	if arrive.In(gioQuan).Format("2006-01-02") != p.WorkDate {
		err = invalid("arrive_at")
		return
	}
	var leave *time.Time
	if p.LeaveAt != nil {
		ve, e := time.Parse(time.RFC3339, *p.LeaveAt)
		if e != nil || !ve.After(arrive) || ve.In(gioQuan).Format("2006-01-02") != p.WorkDate {
			err = invalid("leave_at")
			return
		}
		leave = &ve
	}
	for attempt := 0; attempt < 4; attempt++ {
		replay = false
		err = authz.RunAs(ctx, s.pool, authz.Caller{PersonID: personID}, Gui, func(tx pgx.Tx, _ authz.Granted) error {
			r := newRepository(tx)
			id, e := r.dau(ctx, p.SubmissionCode)
			if e == nil {
				saved, e := r.tin(ctx, id)
				if e != nil {
					return e
				}
				if saved.SentByPersonID != personID || saved.WorkerPersonID != p.WorkerPersonID ||
					saved.WorkDate != p.WorkDate || !saved.ArriveAt.Equal(arrive) || !cungGio(saved.LeaveAt, leave) {
					return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
				}
				out, replay = saved, true
				return nil
			}
			if !errors.Is(e, pgx.ErrNoRows) {
				return e
			}
			homNay, e := r.homNay(ctx)
			if e != nil {
				return e
			}
			if date.Before(homNay) {
				return invalid("work_date")
			}
			if e = r.khaiLyDo(ctx, "tingioden/gui"); e != nil {
				return e
			}
			if e = r.thay(ctx, p.WorkerPersonID, date); e != nil {
				return e
			}
			id, e = r.gui(ctx, p.WorkerPersonID, date, arrive, leave, p.SubmissionCode)
			if e != nil {
				return e
			}
			out, e = r.tin(ctx, id)
			return e
		})
		var pg *pgconn.PgError
		if !errors.As(err, &pg) || pg.Code != "23505" ||
			(pg.ConstraintName != "arrival_notice_submission_code_key" && pg.ConstraintName != "arrival_notice_one_live_key") {
			return
		}
	}
	return
}

// XacNhan khoá tin của chính người gọi trước khi xét; bấm lại không UPDATE nên không sinh vết mới.
func (s *Service) XacNhan(ctx context.Context, personID, id int64) (out Tin, err error) {
	if id <= 0 {
		return out, invalid("arrival_notice_id")
	}
	err = authz.RunAs(ctx, s.pool, authz.Caller{PersonID: personID}, XacNhan, func(tx pgx.Tx, _ authz.Granted) error {
		r := newRepository(tx)
		if e := r.khoa(ctx, id); e != nil {
			if errors.Is(e, pgx.ErrNoRows) {
				return apierr.Error{Code: apierr.CodeArrivalNoticeNotFound}
			}
			return e
		}
		saved, e := r.tin(ctx, id)
		if e != nil {
			return e
		}
		out = saved
		if saved.ConfirmedAt != nil {
			return nil
		}
		if saved.ReplacedAt != nil {
			return apierr.Error{Code: apierr.CodeArrivalNoticeReplaced}
		}
		if e = r.khaiLyDo(ctx, "tingioden/xac_nhan"); e != nil {
			return e
		}
		if e = r.xacNhan(ctx, id); e != nil {
			return e
		}
		out, e = r.tin(ctx, id)
		return e
	})
	return
}

func (s *Service) TheoNgay(ctx context.Context, personID int64, workDate string) (out Trang, err error) {
	date, e := ngay(workDate, "work_date")
	if e != nil {
		return out, e
	}
	err = authz.Read(ctx, s.pool, personID, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).theoNgay(ctx, date)
		return e
	})
	return
}

func (s *Service) CuaToi(ctx context.Context, personID int64) (out Trang, err error) {
	err = authz.Read(ctx, s.pool, personID, authz.NeedPerson, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).cuaToi(ctx)
		return e
	})
	return
}
