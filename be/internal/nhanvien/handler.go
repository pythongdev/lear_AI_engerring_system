package nhanvien

import (
	"encoding/json"
	"strconv"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, s *Service) {
	h := handler{s}
	r.GET("/staff-profiles", h.docHoSo)
	r.PUT("/people/:person_id/start-date", h.suaNgayBatDau)
}

type handler struct{ svc *Service }

func nguoi(c *gin.Context) int64 { id, _ := middleware.Nguoi(c); return id }
func sai(c *gin.Context, field string) {
	apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: field})
}
func tra(c *gin.Context, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) docHoSo(c *gin.Context) {
	out, err := h.svc.DocHoSo(c.Request.Context(), nguoi(c))
	tra(c, map[string]any{"staff_profiles": out}, err)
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
