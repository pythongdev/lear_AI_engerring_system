package nhanvien

import (
	"encoding/json"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, s *Service) {
	h := handler{s}
	r.GET("/staff-profiles", h.docHoSo)
	r.GET("/staff-payments", h.docKhoanCuaNguoi)
	r.POST("/holiday-bonuses", h.ghiThuong)
	r.PUT("/holiday-bonuses/:holiday_bonus_id", h.suaThuong)
	r.PUT("/people/:person_id/start-date", h.suaNgayBatDau)
	r.GET("/staff-reviews", h.docDanhGia)
	r.POST("/staff-reviews", h.themDanhGia)
	r.PUT("/staff-reviews/:staff_review_id", h.suaDanhGia)
	r.POST("/staff-reviews/:staff_review_id/hiding", h.anDanhGia)
	r.GET("/staff-stations", h.docTram)
	r.PUT("/people/:person_id/stations/:station_code", h.ghiTram)
	r.GET("/staff-notes", h.docGhiChu)
	r.POST("/staff-notes", h.themGhiChu)
	r.POST("/staff-notes/:staff_note_id/hiding", h.anGhiChu)
}

type handler struct{ svc *Service }

func nguoi(c *gin.Context) int64 { id, _ := middleware.Nguoi(c); return id }
func sai(c *gin.Context, field string) {
	apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: field})
}
func tra(c *gin.Context, out any, err error) {
	traMa(c, 200, out, err)
}
func traMa(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) docHoSo(c *gin.Context) {
	out, err := h.svc.DocHoSo(c.Request.Context(), nguoi(c))
	tra(c, map[string]any{"staff_profiles": out}, err)
}

func (h handler) docKhoanCuaNguoi(c *gin.Context) {
	id, err := strconv.ParseInt(c.Query("worker_person_id"), 10, 64)
	if err != nil || id <= 0 {
		sai(c, "worker_person_id")
		return
	}
	var tu, den time.Time
	for _, param := range []struct {
		field string
		date  *time.Time
	}{{"from", &tu}, {"to", &den}} {
		value := c.Query(param.field)
		d, err := time.Parse("2006-01-02", value)
		if err != nil || d.Year() < 1 || d.Format("2006-01-02") != value {
			sai(c, param.field)
			return
		}
		*param.date = d
	}
	if den.Before(tu) {
		sai(c, "to")
		return
	}
	out, err := h.svc.DocKhoanCuaNguoi(c.Request.Context(), nguoi(c), id, tu, den)
	tra(c, out, err)
}

// docYeuCauThuong kiểm hình trước quyền; sửa thì mọi ô bắt buộc và có lý do, ghi thì số ngày chia bỏ trống là 1.
func docYeuCauThuong(c *gin.Context, sua bool) (p YeuCauThuong, reason string, ok bool) {
	var raw struct {
		WorkerPersonID json.RawMessage `json:"worker_person_id"`
		AmountVnd      json.RawMessage `json:"amount_vnd"`
		PaidDate       json.RawMessage `json:"paid_date"`
		SpreadDays     json.RawMessage `json:"spread_days"`
		Reason         json.RawMessage `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	if json.Unmarshal(raw.WorkerPersonID, &p.WorkerPersonID) != nil || p.WorkerPersonID <= 0 {
		sai(c, "worker_person_id")
		return
	}
	if json.Unmarshal(raw.AmountVnd, &p.AmountVnd) != nil || p.AmountVnd <= 0 {
		sai(c, "amount_vnd")
		return
	}
	if json.Unmarshal(raw.PaidDate, &p.PaidDate) != nil {
		sai(c, "paid_date")
		return
	}
	if d, err := time.Parse("2006-01-02", p.PaidDate); err != nil || d.Year() < 1 || d.Format("2006-01-02") != p.PaidDate {
		sai(c, "paid_date")
		return
	}
	if len(raw.SpreadDays) == 0 && !sua {
		p.SpreadDays = 1
	} else if json.Unmarshal(raw.SpreadDays, &p.SpreadDays) != nil || p.SpreadDays < 1 || p.SpreadDays > TranNgayChiaThuong {
		sai(c, "spread_days")
		return
	}
	if sua {
		if json.Unmarshal(raw.Reason, &reason) != nil {
			sai(c, "reason")
			return
		}
		reason = strings.TrimSpace(reason)
		if reason == "" || utf8.RuneCountInString(reason) > 500 || strings.ContainsRune(reason, 0) {
			sai(c, "reason")
			return
		}
	}
	return p, reason, true
}

func (h handler) ghiThuong(c *gin.Context) {
	p, _, ok := docYeuCauThuong(c, false)
	if !ok {
		return
	}
	out, err := h.svc.GhiThuong(c.Request.Context(), nguoi(c), p)
	traMa(c, 201, out, err)
}

func (h handler) suaThuong(c *gin.Context) {
	id, ok := maDuongDan(c, "holiday_bonus_id")
	if !ok {
		return
	}
	p, reason, ok := docYeuCauThuong(c, true)
	if !ok {
		return
	}
	out, err := h.svc.SuaThuong(c.Request.Context(), nguoi(c), id, p, reason)
	tra(c, out, err)
}

func (h handler) suaNgayBatDau(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("person_id"), 10, 64)
	if err != nil || id <= 0 {
		sai(c, "person_id")
		return
	}
	var raw struct {
		StartDate json.RawMessage `json:"start_date"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	if len(raw.StartDate) == 0 {
		sai(c, "start_date")
		return
	}
	var ngay *time.Time
	if string(raw.StartDate) != "null" {
		var value string
		if json.Unmarshal(raw.StartDate, &value) != nil {
			sai(c, "start_date")
			return
		}
		d, err := time.Parse("2006-01-02", value)
		if err != nil || d.Year() < 1 || d.Format("2006-01-02") != value {
			sai(c, "start_date")
			return
		}
		ngay = &d
	}
	out, err := h.svc.SuaNgayBatDau(c.Request.Context(), nguoi(c), id, ngay)
	tra(c, out, err)
}

func maDuongDan(c *gin.Context, field string) (int64, bool) {
	id, err := strconv.ParseInt(c.Param(field), 10, 64)
	if err != nil || id <= 0 {
		sai(c, field)
		return 0, false
	}
	return id, true
}

func nguoiDuocGhi(c *gin.Context) (int64, bool) {
	id, err := strconv.ParseInt(c.Query("worker_person_id"), 10, 64)
	if err != nil || id <= 0 {
		sai(c, "worker_person_id")
		return 0, false
	}
	return id, true
}

func kemAn(c *gin.Context) (bool, bool) {
	values, co := c.GetQueryArray("include_hidden")
	if !co {
		return false, true
	}
	if values[0] != "true" && values[0] != "false" {
		sai(c, "include_hidden")
		return false, false
	}
	return values[0] == "true", true
}

func kyHopLe(period string) bool {
	return period == "day" || period == "week" || period == "month"
}

func docYeuCauDanhGia(c *gin.Context, sua bool) (p YeuCauDanhGia, ok bool) {
	var raw struct {
		WorkerPersonID  json.RawMessage `json:"worker_person_id"`
		PeriodCode      json.RawMessage `json:"period_code"`
		PeriodStartDate json.RawMessage `json:"period_start_date"`
		RatingCode      json.RawMessage `json:"rating_code"`
		Remark          json.RawMessage `json:"remark"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	if !sua {
		if json.Unmarshal(raw.WorkerPersonID, &p.WorkerPersonID) != nil || p.WorkerPersonID <= 0 {
			sai(c, "worker_person_id")
			return
		}
		if json.Unmarshal(raw.PeriodCode, &p.PeriodCode) != nil || !kyHopLe(p.PeriodCode) {
			sai(c, "period_code")
			return
		}
		var value string
		if json.Unmarshal(raw.PeriodStartDate, &value) != nil {
			sai(c, "period_start_date")
			return
		}
		day, err := time.Parse("2006-01-02", value)
		if err != nil || day.Year() < 1 || day.Format("2006-01-02") != value ||
			(p.PeriodCode == "week" && day.Weekday() != time.Monday) ||
			(p.PeriodCode == "month" && day.Day() != 1) {
			sai(c, "period_start_date")
			return
		}
		p.PeriodStartDate = day
	}
	if json.Unmarshal(raw.RatingCode, &p.RatingCode) != nil ||
		(p.RatingCode != "good" && p.RatingCode != "ok" && p.RatingCode != "needs_work") {
		sai(c, "rating_code")
		return
	}
	if len(raw.Remark) > 0 && string(raw.Remark) != "null" {
		var value string
		if json.Unmarshal(raw.Remark, &value) != nil || strings.TrimSpace(value) == "" {
			sai(c, "remark")
			return
		}
		value = strings.TrimSpace(value)
		p.Remark = &value
	}
	return p, true
}

func (h handler) docDanhGia(c *gin.Context) {
	worker, ok := nguoiDuocGhi(c)
	if !ok {
		return
	}
	var period string
	if values, co := c.GetQueryArray("period_code"); co {
		period = values[0]
		if !kyHopLe(period) {
			sai(c, "period_code")
			return
		}
	}
	hidden, ok := kemAn(c)
	if !ok {
		return
	}
	out, err := h.svc.DocDanhGia(c.Request.Context(), nguoi(c), worker, period, hidden)
	tra(c, map[string]any{"staff_reviews": out}, err)
}

func (h handler) themDanhGia(c *gin.Context) {
	p, ok := docYeuCauDanhGia(c, false)
	if !ok {
		return
	}
	out, err := h.svc.ThemDanhGia(c.Request.Context(), nguoi(c), p)
	traMa(c, 201, out, err)
}

func (h handler) suaDanhGia(c *gin.Context) {
	id, ok := maDuongDan(c, "staff_review_id")
	if !ok {
		return
	}
	p, ok := docYeuCauDanhGia(c, true)
	if !ok {
		return
	}
	out, err := h.svc.SuaDanhGia(c.Request.Context(), nguoi(c), id, p)
	tra(c, out, err)
}

func (h handler) anDanhGia(c *gin.Context) {
	id, ok := maDuongDan(c, "staff_review_id")
	if !ok {
		return
	}
	var body *struct{}
	if !apierr.ReadJSON(c.Writer, c.Request, &body) {
		return
	}
	if body == nil {
		sai(c, "")
		return
	}
	out, err := h.svc.AnDanhGia(c.Request.Context(), nguoi(c), id)
	tra(c, out, err)
}

func (h handler) docGhiChu(c *gin.Context) {
	worker, ok := nguoiDuocGhi(c)
	if !ok {
		return
	}
	hidden, ok := kemAn(c)
	if !ok {
		return
	}
	out, err := h.svc.DocGhiChu(c.Request.Context(), nguoi(c), worker, hidden)
	tra(c, map[string]any{"staff_notes": out}, err)
}

func (h handler) themGhiChu(c *gin.Context) {
	var raw struct {
		WorkerPersonID json.RawMessage `json:"worker_person_id"`
		Body           json.RawMessage `json:"body"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	var worker int64
	if json.Unmarshal(raw.WorkerPersonID, &worker) != nil || worker <= 0 {
		sai(c, "worker_person_id")
		return
	}
	var body string
	if json.Unmarshal(raw.Body, &body) != nil || strings.TrimSpace(body) == "" {
		sai(c, "body")
		return
	}
	out, err := h.svc.ThemGhiChu(c.Request.Context(), nguoi(c), worker, strings.TrimSpace(body))
	traMa(c, 201, out, err)
}

func (h handler) anGhiChu(c *gin.Context) {
	id, ok := maDuongDan(c, "staff_note_id")
	if !ok {
		return
	}
	var body *struct{}
	if !apierr.ReadJSON(c.Writer, c.Request, &body) {
		return
	}
	if body == nil {
		sai(c, "")
		return
	}
	out, err := h.svc.AnGhiChu(c.Request.Context(), nguoi(c), id)
	tra(c, out, err)
}

func (h handler) docTram(c *gin.Context) {
	out, err := h.svc.DocTram(c.Request.Context(), nguoi(c))
	tra(c, map[string]any{"station_codes": CacTram, "staff": out}, err)
}

func (h handler) ghiTram(c *gin.Context) {
	id, ok := maDuongDan(c, "person_id")
	if !ok {
		return
	}
	tram := c.Param("station_code")
	if !slices.Contains(CacTram, tram) {
		sai(c, "station_code")
		return
	}
	var p struct {
		CanDo *bool `json:"can_do"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	if p.CanDo == nil {
		sai(c, "can_do")
		return
	}
	out, err := h.svc.GhiTram(c.Request.Context(), nguoi(c), id, tram, *p.CanDo)
	tra(c, out, err)
}
