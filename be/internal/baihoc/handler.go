package baihoc

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.GET("/improvement-trials", h.doc)
	r.POST("/improvement-trials", h.them)
	r.POST("/improvement-trials/:improvement_trial_id/hiding", h.an)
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
	out, guiLai, err := h.svc.Them(c.Request.Context(), nguoi, p)
	status := 201
	if guiLai {
		status = 200
	}
	tra(c, status, out, err)
}

func (h handler) an(c *gin.Context) {
	id, err := maViec(c.Param("improvement_trial_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.An(c.Request.Context(), nguoi, id)
	tra(c, 200, out, err)
}
