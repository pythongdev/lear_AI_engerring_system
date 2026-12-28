package nomoi

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.GET("/suppliers", h.doc)
	r.POST("/suppliers", h.them)
	r.GET("/suppliers/:supplier_id/ledger", h.docSo)
	r.PUT("/suppliers/:supplier_id", h.sua)
	r.POST("/suppliers/:supplier_id/hiding", h.an)
	r.POST("/suppliers/:supplier_id/reopening", h.moLai)
	r.POST("/supplier-payments", h.tra)
	r.DELETE("/supplier-payments/:supplier_payment_id", h.xoa)
}

type handler struct{ svc *Service }

func tra(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}

func maTu(c *gin.Context, ten string) (int64, bool) {
	id, err := ma(c.Param(ten), ten)
	if err != nil {
		apierr.WriteError(c.Writer, err)
	}
	return id, err == nil
}

func (h handler) doc(c *gin.Context) {
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), nguoi)
	tra(c, 200, out, err)
}

func (h handler) docSo(c *gin.Context) {
	id, ok := maTu(c, "supplier_id")
	if !ok {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.DocSo(c.Request.Context(), nguoi, id)
	tra(c, 200, out, err)
}

type thanMoi struct {
	Name   string `json:"name"`
	Reason string `json:"reason"`
}

func (h handler) them(c *gin.Context) {
	var p thanMoi
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.Them(c.Request.Context(), nguoi, p.Name)
	tra(c, 201, out, err)
}

func thanVaMa(c *gin.Context, ten string) (id int64, p thanMoi, ok bool) {
	if id, ok = maTu(c, ten); ok {
		ok = apierr.ReadJSON(c.Writer, c.Request, &p)
	}
	return id, p, ok
}

func (h handler) sua(c *gin.Context) {
	id, p, ok := thanVaMa(c, "supplier_id")
	if !ok {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.Sua(c.Request.Context(), nguoi, id, p.Name, p.Reason)
	tra(c, 200, out, err)
}

func (h handler) an(c *gin.Context) {
	id, p, ok := thanVaMa(c, "supplier_id")
	if !ok {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.An(c.Request.Context(), nguoi, id, p.Reason)
	tra(c, 200, out, err)
}

func (h handler) moLai(c *gin.Context) {
	id, p, ok := thanVaMa(c, "supplier_id")
	if !ok {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, err := h.svc.MoLai(c.Request.Context(), nguoi, id, p.Reason)
	tra(c, 200, out, err)
}

func (h handler) tra(c *gin.Context) {
	var p YeuCauTra
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	out, guiLai, err := h.svc.Tra(c.Request.Context(), nguoi, p)
	status := 201
	if guiLai {
		status = 200
	}
	tra(c, status, out, err)
}

func (h handler) xoa(c *gin.Context) {
	id, p, ok := thanVaMa(c, "supplier_payment_id")
	if !ok {
		return
	}
	nguoi, _ := middleware.Nguoi(c)
	if err := h.svc.Xoa(c.Request.Context(), nguoi, id, p.Reason); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	c.Status(204)
}
