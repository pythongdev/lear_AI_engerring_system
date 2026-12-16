package ghinhanh

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.GET("/quick-notes", h.doc)
	r.GET("/quick-notes/end-of-day", h.cuoiBuoi)
	r.POST("/quick-notes", h.them)
	r.PUT("/quick-notes/:quick_note_id/done", h.danhDau)
	r.POST("/quick-notes/:quick_note_id/hiding", h.an)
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
	out, err := h.svc.Doc(c.Request.Context(), personID, c.Query("sale_date"), false)
	tra(c, 200, out, err)
}

func (h handler) cuoiBuoi(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), personID, c.Query("sale_date"), true)
	tra(c, 200, out, err)
}

func (h handler) them(c *gin.Context) {
	var p YeuCauGhi
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Them(c.Request.Context(), personID, p)
	tra(c, 201, out, err)
}

func (h handler) danhDau(c *gin.Context) {
	id, err := MaGhiChu(c.Param("quick_note_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauDanhDau
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.DanhDau(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) an(c *gin.Context) {
	id, err := MaGhiChu(c.Param("quick_note_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.An(c.Request.Context(), personID, id)
	tra(c, 200, out, err)
}
