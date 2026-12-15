// Package thoitiet giữ thời tiết một ngày bán do chủ quán tick (năm ô, tick nhiều ô) và ghi thêm (ADR-161, QLN-03).
package thoitiet

import (
	"context"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var Ghi = authz.Door{Code: "thoitiet/ghi", Need: authz.NeedOwner}

// maHopLe là năm mã của hợp đồng; mỗi mã một cột cờ ở weather_day (ADR-161 điểm 1).
var maHopLe = map[string]bool{"nang": true, "mua": true, "ret": true, "nom": true, "gio_to": true}

type oCo map[string]bool

type YeuCau struct {
	Codes *[]string `json:"codes"`
	Note  *string   `json:"note"`
}
type ThoiTiet struct {
	SaleDate   string    `json:"sale_date"`
	Codes      []string  `json:"codes"`
	Note       *string   `json:"note"`
	PersonID   int64     `json:"person_id"`
	PersonName string    `json:"person_name"`
	RecordedAt time.Time `json:"recorded_at"`
}
type Trang struct {
	SaleDate   string    `json:"sale_date"`
	WeatherDay *ThoiTiet `json:"weather_day"`
	ReadAt     time.Time `json:"read_at"`
}
type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }
func ngay(raw string) (time.Time, error) {
	d, err := time.Parse("2006-01-02", raw)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != raw {
		return time.Time{}, invalid("sale_date")
	}
	return d, nil
}

// Ghi: hình → quyền → luật (chỉ ngày mai theo lịch Việt Nam) → tạo hoặc sửa có vết, rồi đọc lại (ADR-161 điểm 2 · 3).
func (s *Service) Ghi(ctx context.Context, personID int64, saleDate string, p YeuCau) (out ThoiTiet, err error) {
	date, err := ngay(saleDate)
	if err != nil {
		return out, err
	}
	if p.Codes == nil {
		return out, invalid("codes")
	}
	o := oCo{}
	for _, m := range *p.Codes {
		if !maHopLe[m] || o[m] {
			return out, invalid("codes")
		}
		o[m] = true
	}
	if p.Note != nil && (strings.TrimSpace(*p.Note) == "" || utf8.RuneCountInString(*p.Note) > 200) {
		return out, invalid("note")
	}
	err = authz.RunAs(ctx, s.pool, authz.Caller{PersonID: personID}, Ghi, func(tx pgx.Tx, _ authz.Granted) error {
		r := newRepository(tx)
		homNay, e := r.homNay(ctx)
		if e != nil {
			return e
		}
		if !date.Equal(homNay.AddDate(0, 0, 1)) {
			return invalid("sale_date")
		}
		if e = r.khaiLyDo(ctx, "thoitiet/ghi"); e != nil {
			return e
		}
		if e = r.ghi(ctx, date, o, p.Note); e != nil {
			return e
		}
		t, e := r.doc(ctx, date)
		if e == nil && t.WeatherDay != nil {
			out = *t.WeatherDay
		}
		return e
	})
	return
}

func (s *Service) Doc(ctx context.Context, personID int64, saleDate string) (out Trang, err error) {
	date, err := ngay(saleDate)
	if err != nil {
		return out, err
	}
	err = authz.Read(ctx, s.pool, personID, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).doc(ctx, date)
		return e
	})
	return
}
