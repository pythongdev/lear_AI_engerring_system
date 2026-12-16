package thoitiet

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.PUT("/weather-days/:sale_date", h.ghi)
	r.GET("/weather-days/:sale_date", h.doc)
}

type handler struct{ svc *Service }

func (h handler) ghi(c *gin.Context) {
	var p YeuCau
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Ghi(c.Request.Context(), personID, c.Param("sale_date"), p)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) doc(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), personID, c.Param("sale_date"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}
