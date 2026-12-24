package chamcong

import (
	"encoding/json"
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
	r.GET("/attendance-days", h.doc)
	r.POST("/attendance-days", h.ghi)
	r.POST("/attendance-days/:attendance_day_id/cancellation", h.huy)
	r.PUT("/attendance-days/:attendance_day_id/left-at", h.gioVe)
}

type handler struct{ svc *Service }

func nguoi(c *gin.Context) int64       { id, _ := middleware.Nguoi(c); return id }
func sai(c *gin.Context, field string) { apierr.WriteError(c.Writer, invalid(field)) }
func tra(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}
func ngay(raw string) (time.Time, bool) {
	d, err := time.Parse("2006-01-02", raw)
	return d, err == nil && d.Year() >= 1 && d.Format("2006-01-02") == raw
}

func (h handler) doc(c *gin.Context) {
	from, ok := ngay(c.Query("from"))
	if !ok {
		sai(c, "from")
		return
	}
	to, ok := ngay(c.Query("to"))
	if !ok || to.Before(from) || to.After(from.AddDate(0, 0, 61)) {
		sai(c, "to")
		return
	}
	var worker int64
	if values, present := c.GetQueryArray("worker_person_id"); present {
		var err error
		worker, err = strconv.ParseInt(values[0], 10, 64)
		if err != nil || worker <= 0 {
			sai(c, "worker_person_id")
			return
		}
	}
	out, err := h.svc.Doc(c.Request.Context(), nguoi(c), worker, from, to)
	tra(c, 200, map[string]any{"attendance_days": out}, err)
}

func (h handler) ghi(c *gin.Context) {
	var raw struct {
		WorkerID  json.RawMessage `json:"worker_person_id"`
		WorkDate  json.RawMessage `json:"work_date"`
		ArrivedAt json.RawMessage `json:"arrived_at"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	var p YeuCau
	if json.Unmarshal(raw.WorkerID, &p.WorkerID) != nil || p.WorkerID <= 0 {
		sai(c, "worker_person_id")
		return
	}
	var date string
	if json.Unmarshal(raw.WorkDate, &date) != nil {
		sai(c, "work_date")
		return
	}
	var ok bool
	p.WorkDate, ok = ngay(date)
	if !ok {
		sai(c, "work_date")
		return
	}
	if len(raw.ArrivedAt) > 0 && string(raw.ArrivedAt) != "null" {
		var value string
		if json.Unmarshal(raw.ArrivedAt, &value) != nil {
			sai(c, "arrived_at")
			return
		}
		moc, err := time.Parse(time.RFC3339Nano, value)
		if err != nil {
			sai(c, "arrived_at")
			return
		}
		p.ArrivedAt = &moc
	}
	out, err := h.svc.Ghi(c.Request.Context(), nguoi(c), p)
	tra(c, 201, out, err)
}

func (h handler) huy(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("attendance_day_id"), 10, 64)
	if err != nil || id <= 0 {
		sai(c, "attendance_day_id")
		return
	}
	var raw struct {
		CancelNote json.RawMessage `json:"cancel_note"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	var note string
	if json.Unmarshal(raw.CancelNote, &note) != nil || strings.TrimSpace(note) == "" {
		sai(c, "cancel_note")
		return
	}
	out, err := h.svc.Huy(c.Request.Context(), nguoi(c), id, strings.TrimSpace(note))
	tra(c, 200, out, err)
}

func (h handler) gioVe(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("attendance_day_id"), 10, 64)
	if err != nil || id <= 0 {
		sai(c, "attendance_day_id")
		return
	}
	var raw struct {
		LeftAt json.RawMessage `json:"left_at"`
		Reason json.RawMessage `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	var value *string
	if json.Unmarshal(raw.LeftAt, &value) != nil { // thiếu khoá cũng sai: bỏ giờ phải gửi null
		sai(c, "left_at")
		return
	}
	var ve *time.Time
	if value != nil {
		moc, err := time.Parse(time.RFC3339Nano, *value)
		if err != nil {
			sai(c, "left_at")
			return
		}
		moc = time.UnixMicro(moc.UnixMicro()) // độ mịn của timestamptz, để so đúng giờ đang có
		ve = &moc
	}
	var reason string
	if len(raw.Reason) > 0 && (json.Unmarshal(raw.Reason, &reason) != nil || utf8.RuneCountInString(reason) > 500) {
		sai(c, "reason")
		return
	}
	out, err := h.svc.GioVe(c.Request.Context(), nguoi(c), id, ve, strings.TrimSpace(reason))
	tra(c, 200, out, err)
}
