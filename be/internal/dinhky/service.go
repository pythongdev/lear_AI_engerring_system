// Package dinhky giữ việc định kỳ của quán: tên, khoảng cách, những lần đã làm (ADR-187 điểm 6, TKY-20). Ngày hẹn tính lúc đọc từ lần gần nhất.
// Trong app, không gửi ra ngoài; không việc nào có sẵn.
package dinhky

import (
	"context"
	"errors"
	"strconv"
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
	Them    = authz.Door{Code: "dinhky/them", Need: authz.NeedOwner}
	Sua     = authz.Door{Code: "dinhky/sua", Need: authz.NeedOwner}
	An      = authz.Door{Code: "dinhky/an", Need: authz.NeedOwner}
	DaLam   = authz.Door{Code: "dinhky/da_lam", Need: authz.NeedOwner}
	BoDaLam = authz.Door{Code: "dinhky/bo_da_lam", Need: authz.NeedOwner}
)

// Trạng thái của một việc lúc đọc: chưa ghi lần nào, chưa tới hẹn, đúng ngày hẹn, quá hẹn.
const (
	ChuaGhi = "never_done"
	ChuaToi = "upcoming"
	DenHen  = "due"
	QuaHen  = "overdue"
)

const khoangToiDa = 3660

type Viec struct {
	ID               int64   `json:"recurring_task_id"`
	Name             string  `json:"name"`
	IntervalDays     int64   `json:"interval_days"`
	Status           string  `json:"status"`
	LastCompletionID *int64  `json:"last_completion_id"`
	LastDoneDate     *string `json:"last_done_date"`
	DueDate          *string `json:"due_date"`
	DaysOverdue      *int64  `json:"days_overdue"`
}

type DanhSach struct {
	Tasks    []Viec    `json:"tasks"`
	DueCount int64     `json:"due_count"`
	ReadAt   time.Time `json:"read_at"`
}

type YeuCau struct {
	Name         *string `json:"name"`
	IntervalDays *int64  `json:"interval_days"`
}

type YeuCauDaLam struct {
	DoneDate *string `json:"done_date"`
}

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

var khongCo = apierr.Error{Code: apierr.CodeRecurringTaskNotFound}

func ma(raw, field string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, invalid(field)
	}
	return id, nil
}

func (p YeuCau) kiem() (ten string, ngay int32, err error) {
	if p.Name == nil || !utf8.ValidString(*p.Name) {
		return "", 0, invalid("name")
	}
	if ten = strings.TrimSpace(*p.Name); ten == "" || utf8.RuneCountInString(ten) > 100 {
		return "", 0, invalid("name")
	}
	if p.IntervalDays == nil || *p.IntervalDays < 1 || *p.IntervalDays > khoangToiDa {
		return "", 0, invalid("interval_days")
	}
	return ten, int32(*p.IntervalDays), nil
}

func (s *Service) Doc(ctx context.Context, nguoi int64) (out DanhSach, err error) {
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		if out.Tasks, e = newRepository(tx).doc(ctx, 0); e != nil {
			return e
		}
		for _, v := range out.Tasks {
			if v.Status == DenHen || v.Status == QuaHen {
				out.DueCount++
			}
		}
		out.ReadAt, e = ngayban.DongHo(ctx, tx)
		return e
	})
	return out, err
}

// ghi: hình → quyền → khoá việc chưa ẩn → làm → đọc lại đúng việc ấy.
func (s *Service) ghi(ctx context.Context, nguoi int64, cua authz.Door, id int64, viec func(r repository, cu Viec) error) (out Viec, err error) {
	err = authz.Run(ctx, s.pool, nguoi, cua, func(tx pgx.Tx) error {
		r := newRepository(tx)
		cu, e := r.khoa(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return khongCo
		}
		if e != nil {
			return e
		}
		if e = r.khaiLyDo(ctx, cua.Code); e != nil {
			return e
		}
		if e = viec(r, cu); e != nil {
			return e
		}
		out, e = r.mot(ctx, id)
		return e
	})
	return out, err
}

func (s *Service) Them(ctx context.Context, nguoi int64, p YeuCau) (out Viec, err error) {
	ten, ngay, err := p.kiem()
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, nguoi, Them, func(tx pgx.Tx) error {
		r := newRepository(tx)
		id, e := r.them(ctx, ten, ngay)
		if e != nil {
			return e
		}
		out, e = r.mot(ctx, id)
		return e
	})
	return out, err
}

func (s *Service) Sua(ctx context.Context, nguoi, id int64, p YeuCau) (out Viec, err error) {
	ten, ngay, err := p.kiem()
	if err != nil {
		return out, err
	}
	return s.ghi(ctx, nguoi, Sua, id, func(r repository, cu Viec) error {
		if cu.Name == ten && cu.IntervalDays == int64(ngay) {
			return nil
		}
		return r.sua(ctx, id, ten, ngay)
	})
}

func (s *Service) An(ctx context.Context, nguoi, id int64) (Viec, error) {
	return s.ghi(ctx, nguoi, An, id, func(r repository, _ Viec) error { return r.an(ctx, id) })
}

// DaLam đánh dấu đã làm vào một ngày; cùng ngày lần nữa thì không ghi thêm và daCo là true.
func (s *Service) DaLam(ctx context.Context, nguoi, id int64, p YeuCauDaLam) (out Viec, daCo bool, err error) {
	if p.DoneDate == nil {
		return out, false, invalid("done_date")
	}
	d, err := time.Parse("2006-01-02", *p.DoneDate)
	if err != nil || d.Year() < 2000 || d.Format("2006-01-02") != *p.DoneDate {
		return out, false, invalid("done_date")
	}
	out, err = s.ghi(ctx, nguoi, DaLam, id, func(r repository, _ Viec) error {
		chuaToi, e := r.ngayChuaToi(ctx, *p.DoneDate)
		if e != nil {
			return e
		}
		if chuaToi {
			return invalid("done_date")
		}
		n, e := r.daLam(ctx, id, *p.DoneDate)
		daCo = n == 0
		return e
	})
	return out, daCo, err
}

func (s *Service) BoDaLam(ctx context.Context, nguoi, id, lan int64) (Viec, error) {
	return s.ghi(ctx, nguoi, BoDaLam, id, func(r repository, _ Viec) error {
		n, e := r.boDaLam(ctx, id, lan)
		if e == nil && n == 0 {
			return apierr.Error{Code: apierr.CodeRecurringTaskCompletionNotFound}
		}
		return e
	})
}
