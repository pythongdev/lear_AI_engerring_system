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
	r.GET("/hourly-rates", h.docMuc)
	r.POST("/hourly-rates", h.datMuc)
	r.PUT("/hourly-rates/:hourly_rate_id", h.suaMuc)
	r.POST("/hourly-rates/:hourly_rate_id/voiding", h.boMuc)
	r.GET("/day-wages/:work_date", h.congNgay)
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

func (h handler) docMuc(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.DocMucGio(c.Request.Context(), personID)
	tra(c, 200, out, err)
}

func (h handler) datMuc(c *gin.Context) {
	var p YeuCauDatMuc
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.DatMucGio(c.Request.Context(), personID, p)
	tra(c, 201, out, err)
}

func (h handler) suaMuc(c *gin.Context) {
	id, err := parseID(c.Param("hourly_rate_id"), "hourly_rate_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauSua
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.SuaMucGio(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) boMuc(c *gin.Context) {
	id, err := parseID(c.Param("hourly_rate_id"), "hourly_rate_id")
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	var p YeuCauBo
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.BoMucGio(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) congNgay(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.DocCongNgay(c.Request.Context(), personID, c.Param("work_date"))
	tra(c, 200, out, err)
}
