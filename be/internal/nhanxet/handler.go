package nhanxet

import (
	"strconv"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.POST("/table-session-ratings", h.cham)
	r.GET("/table-session-ratings/:rating_ref", h.trangThai)
	r.POST("/table-session-ratings/:table_session_rating_id/hiding", h.anSao)
	r.POST("/table-sessions/:table_session_id/notes", h.ghi)
	r.GET("/table-sessions/feedback", h.doc)
	r.GET("/table-session-notes/mine", h.cuaToi)
	r.POST("/table-session-notes/:table_session_note_id/hiding", h.anGhiChu)
}

type handler struct{ svc *Service }

func tra(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}

// ma đọc mã nguyên dương trên đường dẫn.
func ma(c *gin.Context, field string) (int64, bool) {
	id, err := strconv.ParseInt(c.Param(field), 10, 64)
	if err != nil || id < 1 {
		apierr.WriteError(c.Writer, invalid(field))
		return 0, false
	}
	return id, true
}

func (h handler) cham(c *gin.Context) {
	var p YeuCauCham
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	out, err := h.svc.Cham(c.Request.Context(), p)
	tra(c, 201, out, err)
}

func (h handler) trangThai(c *gin.Context) {
	out, err := h.svc.TrangThai(c.Request.Context(), c.Param("rating_ref"), c.Query("device_key"))
	tra(c, 200, out, err)
}

func (h handler) anSao(c *gin.Context) {
	id, ok := ma(c, "table_session_rating_id")
	if !ok {
		return
	}
	var p YeuCauAn
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.AnSao(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) anGhiChu(c *gin.Context) {
	id, ok := ma(c, "table_session_note_id")
	if !ok {
		return
	}
	var p YeuCauAn
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.AnGhiChu(c.Request.Context(), personID, id, p)
	tra(c, 200, out, err)
}

func (h handler) ghi(c *gin.Context) {
	id, ok := ma(c, "table_session_id")
	if !ok {
		return
	}
	var p YeuCauGhi
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Ghi(c.Request.Context(), personID, id, p)
	tra(c, 201, out, err)
}

func (h handler) doc(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), personID, c.Query("sale_date"))
	tra(c, 200, out, err)
}

func (h handler) cuaToi(c *gin.Context) {
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.CuaToi(c.Request.Context(), personID, c.Query("sale_date"))
	tra(c, 200, out, err)
}
