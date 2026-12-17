// Package tiencong giữ nhịp trả của người làm và sổ tiền công chủ quán tự điền (ADR-166, QLN-06, I-051).
// Máy không cộng dòng thành lương tháng và không nối tới két.
package tiencong

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	DatNhipTra = authz.Door{Code: "tiencong/dat_nhip_tra", Need: authz.NeedOwner}
	Ghi        = authz.Door{Code: "tiencong/ghi", Need: authz.NeedOwner}
	Sua        = authz.Door{Code: "tiencong/sua", Need: authz.NeedOwner}
	Bo         = authz.Door{Code: "tiencong/bo", Need: authz.NeedOwner}
)

type PayRhythm struct {
	PersonID    int64   `json:"person_id"`
	DisplayName string  `json:"display_name"`
	PayRhythm   *string `json:"pay_rhythm"`
}

type WageEntry struct {
	WageEntryID       int64      `json:"wage_entry_id"`
	WorkerPersonID    int64      `json:"worker_person_id"`
	WorkerName        string     `json:"worker_name"`
	PeriodKind        string     `json:"period_kind"`
	PeriodDate        string     `json:"period_date"`
	AmountVnd         int64      `json:"amount_vnd"`
	CreatedByPersonID int64      `json:"created_by_person_id"`
	CreatedAt         time.Time  `json:"created_at"`
	VoidedAt          *time.Time `json:"voided_at"`
}

type WageBook struct {
	From    string      `json:"from"`
	To      string      `json:"to"`
	People  []PayRhythm `json:"people"`
	Entries []WageEntry `json:"entries"`
	ReadAt  time.Time   `json:"read_at"`
}

type YeuCauDatNhipTra struct {
	PayRhythm json.RawMessage `json:"pay_rhythm"`
}

type YeuCauGhi struct {
	WorkerPersonID json.RawMessage `json:"worker_person_id"`
	PeriodDate     json.RawMessage `json:"period_date"`
	AmountVnd      json.RawMessage `json:"amount_vnd"`
}

type YeuCauSua struct {
	AmountVnd json.RawMessage `json:"amount_vnd"`
	Reason    json.RawMessage `json:"reason"`
}

type YeuCauBo struct {
	Reason json.RawMessage `json:"reason"`
}

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

func parseID(raw, field string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, invalid(field)
	}
	return id, nil
}

func parsePosInt64(raw json.RawMessage, field string) (int64, error) {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 || bytes.Equal(trimmed, []byte("null")) || trimmed[0] == '"' {
		return 0, invalid(field)
	}
	var n json.Number
	if err := json.Unmarshal(trimmed, &n); err != nil {
		return 0, invalid(field)
	}
	v, err := n.Int64()
	if err != nil || v < 1 {
		return 0, invalid(field)
	}
	return v, nil
}

func parseDate(raw, field string) (time.Time, error) {
	d, err := time.Parse("2006-01-02", raw)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != raw {
		return time.Time{}, invalid(field)
	}
	return d, nil
}

func parseJSONDate(raw json.RawMessage, field string) (time.Time, error) {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 || bytes.Equal(trimmed, []byte("null")) {
		return time.Time{}, invalid(field)
	}
	var s string
	if err := json.Unmarshal(trimmed, &s); err != nil {
		return time.Time{}, invalid(field)
	}
	return parseDate(s, field)
}

func parsePayRhythm(raw json.RawMessage) (*string, error) {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 {
		return nil, invalid("pay_rhythm")
	}
	if bytes.Equal(trimmed, []byte("null")) {
		return nil, nil
	}
	var s string
	if err := json.Unmarshal(trimmed, &s); err != nil {
		return nil, invalid("pay_rhythm")
	}
	if s != "theo_ngay" && s != "theo_thang" {
		return nil, invalid("pay_rhythm")
	}
	return &s, nil
}

func parseReason(raw json.RawMessage) (string, error) {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 || bytes.Equal(trimmed, []byte("null")) {
		return "", invalid("reason")
	}
	var s string
	if err := json.Unmarshal(trimmed, &s); err != nil {
		return "", invalid("reason")
	}
	if !utf8.ValidString(s) || strings.TrimSpace(s) == "" || utf8.RuneCountInString(s) > 500 {
		return "", invalid("reason")
	}
	return strings.TrimSpace(s), nil
}

func samePtr(a, b *string) bool {
	if a == nil && b == nil {
		return true
	}
	if a == nil || b == nil {
		return false
	}
	return *a == *b
}

// DatNhipTra đặt hoặc bỏ nhịp trả của một người làm; đặt đúng nhịp đang có thì không ghi vết (ADR-166 điểm 1).
func (s *Service) DatNhipTra(ctx context.Context, actorID, targetPersonID int64, p YeuCauDatNhipTra) (out PayRhythm, err error) {
	if targetPersonID < 1 {
		return out, invalid("person_id")
	}
	nhip, err := parsePayRhythm(p.PayRhythm)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, DatNhipTra, func(tx pgx.Tx) error {
		r := newRepository(tx)
		isOwner, cur, e := r.khoaNguoi(ctx, targetPersonID)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodePersonNotFound}
		}
		if e != nil {
			return e
		}
		if isOwner {
			return invalid("person_id")
		}
		if !samePtr(cur, nhip) {
			if e = r.khaiLyDo(ctx, DatNhipTra.Code); e != nil {
				return e
			}
			if e = r.datNhipTra(ctx, targetPersonID, nhip); e != nil {
				return e
			}
		}
		out, e = r.nhipNguoi(ctx, targetPersonID)
		return e
	})
	return
}

// GhiDong ghi một dòng tiền công cho người làm theo nhịp trả lúc ghi (ADR-166 điểm 2 · 4).
func (s *Service) GhiDong(ctx context.Context, actorID int64, p YeuCauGhi) (out WageEntry, err error) {
	workerID, err := parsePosInt64(p.WorkerPersonID, "worker_person_id")
	if err != nil {
		return out, err
	}
	periodDate, err := parseJSONDate(p.PeriodDate, "period_date")
	if err != nil {
		return out, err
	}
	amountVnd, err := parsePosInt64(p.AmountVnd, "amount_vnd")
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, Ghi, func(tx pgx.Tx) error {
		r := newRepository(tx)
		isOwner, payRhythm, e := r.khoaNguoi(ctx, workerID)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodePersonNotFound}
		}
		if e != nil {
			return e
		}
		if isOwner {
			return invalid("worker_person_id")
		}
		if payRhythm == nil {
			return apierr.Error{Code: apierr.CodePayRhythmNotSet}
		}
		homNay, e := r.homNay(ctx)
		if e != nil {
			return e
		}
		if periodDate.Format("2006-01-02") > homNay.Format("2006-01-02") {
			return invalid("period_date")
		}
		var periodKind string
		switch *payRhythm {
		case "theo_ngay":
			periodKind = "ngay"
		case "theo_thang":
			if periodDate.Weekday() != time.Saturday {
				return invalid("period_date")
			}
			periodKind = "tuan"
		default:
			return apierr.Error{Code: apierr.CodeInternalError}
		}
		id, e := r.ghi(ctx, workerID, periodKind, periodDate, amountVnd)
		if e != nil {
			return e
		}
		out, e = r.dong(ctx, id)
		return e
	})
	return
}

// SuaDong sửa số tiền của một dòng tiền công còn sống; đặt đúng số đang có thì không ghi vết (ADR-166 điểm 5).
func (s *Service) SuaDong(ctx context.Context, actorID, entryID int64, p YeuCauSua) (out WageEntry, err error) {
	if entryID < 1 {
		return out, invalid("wage_entry_id")
	}
	amountVnd, err := parsePosInt64(p.AmountVnd, "amount_vnd")
	if err != nil {
		return out, err
	}
	reason, err := parseReason(p.Reason)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, Sua, func(tx pgx.Tx) error {
		r := newRepository(tx)
		curAmount, e := r.khoaDong(ctx, entryID)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeWageEntryNotFound}
		}
		if e != nil {
			return e
		}
		if curAmount != amountVnd {
			if e = r.khaiLyDo(ctx, reason); e != nil {
				return e
			}
			if e = r.sua(ctx, entryID, amountVnd); e != nil {
				return e
			}
		}
		out, e = r.dong(ctx, entryID)
		return e
	})
	return
}

// BoDong đánh dấu bỏ một dòng tiền công còn sống với lý do vào vết (ADR-166 điểm 5).
func (s *Service) BoDong(ctx context.Context, actorID, entryID int64, p YeuCauBo) (out WageEntry, err error) {
	if entryID < 1 {
		return out, invalid("wage_entry_id")
	}
	reason, err := parseReason(p.Reason)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, Bo, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khaiLyDo(ctx, reason); e != nil {
			return e
		}
		n, e := r.bo(ctx, entryID)
		if e != nil {
			return e
		}
		if n == 0 {
			return apierr.Error{Code: apierr.CodeWageEntryNotFound}
		}
		out, e = r.dong(ctx, entryID)
		return e
	})
	return
}

// DocSo đọc danh sách người làm kèm nhịp trả và các dòng tiền công còn sống trong khoảng ngày (tối đa 62 ngày).
func (s *Service) DocSo(ctx context.Context, actorID int64, rawFrom, rawTo string) (out WageBook, err error) {
	fromDate, err := parseDate(rawFrom, "from")
	if err != nil {
		return out, err
	}
	toDate, err := parseDate(rawTo, "to")
	if err != nil {
		return out, err
	}
	if toDate.Before(fromDate) || toDate.After(fromDate.AddDate(0, 0, 61)) {
		return out, invalid("to")
	}
	err = authz.Read(ctx, s.pool, actorID, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		people, e := r.docNguoi(ctx)
		if e != nil {
			return e
		}
		entries, e := r.docDong(ctx, fromDate, toDate)
		if e != nil {
			return e
		}
		readAt, e := r.hienTai(ctx)
		if e != nil {
			return e
		}
		out = WageBook{
			From:    rawFrom,
			To:      rawTo,
			People:  people,
			Entries: entries,
			ReadAt:  readAt,
		}
		return nil
	})
	return
}
