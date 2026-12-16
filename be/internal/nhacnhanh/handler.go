package nhacnhanh

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.GET("/quick-reminders", h.doc)
	r.POST("/quick-reminders", h.them)
	r.PUT("/quick-reminders/:quick_reminder_id", h.sua)
	r.POST("/quick-reminders/:quick_reminder_id/hiding", h.an)
	r.POST("/quick-reminders/:quick_reminder_id/sendings", h.gui)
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
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), personID)
	tra(c, 200, out, err)
}

func (h handler) them(c *gin.Context) {
	var p YeuCauCau
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Them(c.Request.Context(), personID, p)
	tra(c, 201, out, err)
}

func (h handler) sua(c *gin.Context) {
	id, err := MaCau(c.Param("quick_reminder_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauCau
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Sua(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) an(c *gin.Context) {
	id, err := MaCau(c.Param("quick_reminder_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.An(c.Request.Context(), personID, id)
	tra(c, 200, out, err)
}

func (h handler) gui(c *gin.Context) {
	id, err := MaCau(c.Param("quick_reminder_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauGui
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, replay, err := h.svc.Gui(c.Request.Context(), personID, id, p)
	status := 201
	if replay {
		status = 200
	}
	tra(c, status, out, err)
}
