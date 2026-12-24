package tiencong

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

// Mức mỗi giờ có ngày hiệu lực và tiền công gợi ý của một ngày (ADR-182 điểm 3 · 4, TQ3-19, I-053). Số gợi ý chỉ đọc ra,
// không tự thành dòng wage_entry (I-051).
var (
	DatMuc = authz.Door{Code: "tiencong/dat_muc", Need: authz.NeedOwner}
	SuaMuc = authz.Door{Code: "tiencong/sua_muc", Need: authz.NeedOwner}
	BoMuc  = authz.Door{Code: "tiencong/bo_muc", Need: authz.NeedOwner}
)

// mucToiDa là trần kỹ thuật để phép nhân phút × mức không tràn, không phải luật của quán.
const mucToiDa = 1_000_000_000

type HourlyRate struct {
	HourlyRateID      int64      `json:"hourly_rate_id"`
	WorkerPersonID    int64      `json:"worker_person_id"`
	WorkerName        string     `json:"worker_name"`
	EffectiveDate     string     `json:"effective_date"`
	AmountVnd         int64      `json:"amount_vnd"`
	CreatedByPersonID int64      `json:"created_by_person_id"`
	CreatedAt         time.Time  `json:"created_at"`
	VoidedAt          *time.Time `json:"voided_at"`
}

type HourlyRates struct {
	Rates  []HourlyRate `json:"hourly_rates"`
	ReadAt time.Time    `json:"read_at"`
}

type RecordedWage struct {
	WageEntryID int64  `json:"wage_entry_id"`
	PeriodKind  string `json:"period_kind"`
	PeriodDate  string `json:"period_date"`
	AmountVnd   int64  `json:"amount_vnd"`
}

type DayWagePerson struct {
	WorkerPersonID   int64         `json:"worker_person_id"`
	WorkerName       string        `json:"worker_name"`
	AttendanceDayID  *int64        `json:"attendance_day_id"`
	ArriveAt         *time.Time    `json:"arrive_at"`
	ArrivedAt        *time.Time    `json:"arrived_at"`
	LeaveAt          *time.Time    `json:"leave_at"`
	LeftAt           *time.Time    `json:"left_at"`
	WorkedMinutes    *int64        `json:"worked_minutes"`
	OvertimeMinutes  *int64        `json:"overtime_minutes"`
	HourlyRateVnd    *int64        `json:"hourly_rate_vnd"`
	SuggestedWageVnd *int64        `json:"suggested_wage_vnd"`
	IsProvisional    bool          `json:"is_provisional"`
	Missing          []string      `json:"missing"`
	RecordedWage     *RecordedWage `json:"recorded_wage"`
}

type DayWages struct {
	WorkDate          string          `json:"work_date"`
	People            []DayWagePerson `json:"people"`
	SuggestedTotalVnd *int64          `json:"suggested_total_vnd"`
	UncountedCount    int64           `json:"uncounted_count"`
	ReadAt            time.Time       `json:"read_at"`
}

type YeuCauDatMuc struct {
	WorkerPersonID json.RawMessage `json:"worker_person_id"`
	EffectiveDate  json.RawMessage `json:"effective_date"`
	AmountVnd      json.RawMessage `json:"amount_vnd"`
}

func parseMuc(raw json.RawMessage) (int64, error) {
	v, err := parsePosInt64(raw, "amount_vnd")
	if err == nil && v > mucToiDa {
		return 0, invalid("amount_vnd")
	}
	return v, err
}

// DatMucGio thêm một mức; ngày trước ngày hiệu lực giữ mức cũ.
func (s *Service) DatMucGio(ctx context.Context, actorID int64, p YeuCauDatMuc) (out HourlyRate, err error) {
	workerID, err := parsePosInt64(p.WorkerPersonID, "worker_person_id")
	if err != nil {
		return out, err
	}
	tuNgay, err := parseJSONDate(p.EffectiveDate, "effective_date")
	if err != nil {
		return out, err
	}
	muc, err := parseMuc(p.AmountVnd)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, DatMuc, func(tx pgx.Tx) error {
		r := newRepository(tx)
		isOwner, _, e := r.khoaNguoi(ctx, workerID)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodePersonNotFound}
		}
		if e != nil {
			return e
		}
		if isOwner {
			return invalid("worker_person_id")
		}
		id, e := r.datMuc(ctx, workerID, tuNgay, muc)
		if e != nil {
			return e
		}
		out, e = r.muc(ctx, id)
		return e
	})
	return
}

// SuaMucGio sửa số tiền của một mức chưa bỏ; đặt đúng số đang có thì không ghi vết.
func (s *Service) SuaMucGio(ctx context.Context, actorID, id int64, p YeuCauSua) (out HourlyRate, err error) {
	muc, err := parseMuc(p.AmountVnd)
	if err != nil {
		return out, err
	}
	reason, err := parseReason(p.Reason)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, SuaMuc, func(tx pgx.Tx) error {
		r := newRepository(tx)
		cu, e := r.khoaMuc(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeHourlyRateNotFound}
		}
		if e != nil {
			return e
		}
		if cu != muc {
			if e = r.khaiLyDo(ctx, reason); e != nil {
				return e
			}
			if e = r.suaMuc(ctx, id, muc); e != nil {
				return e
			}
		}
		out, e = r.muc(ctx, id)
		return e
	})
	return
}

func (s *Service) BoMucGio(ctx context.Context, actorID, id int64, p YeuCauBo) (out HourlyRate, err error) {
	reason, err := parseReason(p.Reason)
	if err != nil {
		return out, err
	}
	err = authz.Run(ctx, s.pool, actorID, BoMuc, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khaiLyDo(ctx, reason); e != nil {
			return e
		}
		n, e := r.boMuc(ctx, id)
		if e != nil {
			return e
		}
		if n == 0 {
			return apierr.Error{Code: apierr.CodeHourlyRateNotFound}
		}
		out, e = r.muc(ctx, id)
		return e
	})
	return
}

func (s *Service) DocMucGio(ctx context.Context, actorID int64) (out HourlyRates, err error) {
	err = authz.Read(ctx, s.pool, actorID, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		var e error
		if out.Rates, e = r.docMuc(ctx, 0); e != nil {
			return e
		}
		out.ReadAt, e = r.docLuc(ctx)
		return e
	})
	return
}

// DocCongNgay đọc bốn mốc giờ và số gợi ý của từng người trong một ngày; không ghi gì (I-051).
func (s *Service) DocCongNgay(ctx context.Context, actorID int64, rawNgay string) (out DayWages, err error) {
	ngay, err := parseDate(rawNgay, "work_date")
	if err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, actorID, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		out = DayWages{WorkDate: rawNgay}
		var e error
		if out.People, e = r.congNgay(ctx, ngay); e != nil {
			return e
		}
		var tong, tinhDuoc int64
		for i := range out.People {
			p := &out.People[i]
			k := tinhCong(p.AttendanceDayID != nil, p.ArrivedAt, p.LeaveAt, p.LeftAt, p.HourlyRateVnd)
			p.WorkedMinutes, p.OvertimeMinutes, p.SuggestedWageVnd = k.Phut, k.LamThem, k.GoiY
			p.IsProvisional, p.Missing = k.TamTinh, k.Thieu
			if k.GoiY != nil {
				tong += *k.GoiY
				tinhDuoc++
			} else if p.AttendanceDayID != nil {
				out.UncountedCount++
			}
		}
		if tinhDuoc > 0 || out.UncountedCount == 0 {
			out.SuggestedTotalVnd = &tong
		}
		out.ReadAt, e = r.docLuc(ctx)
		return e
	})
	return
}
