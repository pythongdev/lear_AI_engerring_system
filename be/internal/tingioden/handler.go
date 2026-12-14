package tingioden

import (
	"strconv"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.POST("/arrival-notices", h.gui)
	r.POST("/arrival-notices/:arrival_notice_id/confirmation", h.xacNhan)
	r.GET("/arrival-notices/mine", h.cuaToi)
	r.GET("/arrival-notices", h.theoNgay)
}

type handler struct{ svc *Service }

func (h handler) gui(c *gin.Context) {
	var p YeuCau
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, replay, err := h.svc.Gui(c.Request.Context(), personID, p)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	status := 201
	if replay {
		status = 200
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) xacNhan(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("arrival_notice_id"), 10, 64)
	if err != nil || id <= 0 {
		apierr.WriteError(c.Writer, invalid("arrival_notice_id"))
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.XacNhan(c.Request.Context(), personID, id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) theoNgay(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.TheoNgay(c.Request.Context(), personID, c.Query("work_date"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) cuaToi(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.CuaToi(c.Request.Context(), personID)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}
