package dinhky

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.GET("/recurring-tasks", h.doc)
	r.POST("/recurring-tasks", h.them)
	r.PUT("/recurring-tasks/:recurring_task_id", h.sua)
	r.POST("/recurring-tasks/:recurring_task_id/hiding", h.an)
	r.POST("/recurring-tasks/:recurring_task_id/completions", h.daLam)
	r.POST("/recurring-tasks/:recurring_task_id/completions/:completion_id/voiding", h.boDaLam)
}

type handler struct{ svc *Service }

func tra(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) doc(c *gin.Context) {
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), nguoi)
	tra(c, 200, out, err)
}

func (h handler) them(c *gin.Context) {
	var p YeuCau
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.Them(c.Request.Context(), nguoi, p)
	tra(c, 201, out, err)
}

func maViec(c *gin.Context) (int64, bool) {
	id, err := ma(c.Param("recurring_task_id"), "recurring_task_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
	}
	return id, err == nil
}

func (h handler) sua(c *gin.Context) {
	id, ok := maViec(c)
	var p YeuCau
	if !ok || !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.Sua(c.Request.Context(), nguoi, id, p)
	tra(c, 200, out, err)
}

func (h handler) an(c *gin.Context) {
	id, ok := maViec(c)
	if !ok {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.An(c.Request.Context(), nguoi, id)
	tra(c, 200, out, err)
}

func (h handler) daLam(c *gin.Context) {
	id, ok := maViec(c)
	var p YeuCauDaLam
	if !ok || !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, daCo, err := h.svc.DaLam(c.Request.Context(), nguoi, id, p)
	status := 201
	if daCo {
		status = 200
	}
	tra(c, status, out, err)
}

func (h handler) boDaLam(c *gin.Context) {
	id, ok := maViec(c)
	if !ok {
		return
	}
	lan, err := ma(c.Param("completion_id"), "completion_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.BoDaLam(c.Request.Context(), nguoi, id, lan)
	tra(c, 200, out, err)
}
