package tiencong

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.PUT("/pay-rhythms/:person_id", h.datNhipTra)
	r.POST("/wage-entries", h.ghi)
	r.PUT("/wage-entries/:wage_entry_id", h.sua)
	r.POST("/wage-entries/:wage_entry_id/voiding", h.bo)
	r.GET("/wage-book", h.doc)
}

type handler struct{ svc *Service }

func tra(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) datNhipTra(c *gin.Context) {
	id, err := parseID(c.Param("person_id"), "person_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauDatNhipTra
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.DatNhipTra(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) ghi(c *gin.Context) {
	var p YeuCauGhi
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.GhiDong(c.Request.Context(), personID, p)
	tra(c, 201, out, err)
}

func (h handler) sua(c *gin.Context) {
	id, err := parseID(c.Param("wage_entry_id"), "wage_entry_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauSua
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.SuaDong(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) bo(c *gin.Context) {
	id, err := parseID(c.Param("wage_entry_id"), "wage_entry_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauBo
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.BoDong(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) doc(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.DocSo(c.Request.Context(), personID, c.Query("from"), c.Query("to"))
	tra(c, 200, out, err)
}
