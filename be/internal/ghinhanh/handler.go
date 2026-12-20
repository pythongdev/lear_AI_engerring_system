package ghinhanh

import (
	"errors"
	"io"
	"net/http"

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
	r.POST("/quick-notes/:quick_note_id/recording", h.ghiAm)
	r.GET("/quick-notes/:quick_note_id/recording", h.nghe)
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

// ghiAm đọc multipart một trường file; hình xét trước quyền (ADR-167 điểm 2).
func (h handler) ghiAm(c *gin.Context) {
	id, err := MaGhiChu(c.Param("quick_note_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, CoToiDa+(1<<20))
	err = c.Request.ParseMultipartForm(1 << 20)
	if c.Request.MultipartForm != nil {
		defer c.Request.MultipartForm.RemoveAll()
	}
	if err != nil {
		var large *http.MaxBytesError
		if errors.As(err, &large) {
			apierr.WriteError(c.Writer, apierr.Error{Code: apierr.CodeFileTooLarge})
		} else {
			apierr.WriteError(c.Writer, invalid("file"))
		}
		return
	}
	files := c.Request.MultipartForm.File["file"]
	if len(files) != 1 || files[0].Size == 0 {
		apierr.WriteError(c.Writer, invalid("file"))
		return
	}
	if files[0].Size > CoToiDa {
		apierr.WriteError(c.Writer, apierr.Error{Code: apierr.CodeFileTooLarge})
		return
	}
	f, err := files[0].Open()
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	defer f.Close()
	data, err := io.ReadAll(io.LimitReader(f, CoToiDa+1))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	personID, _ := middleware.Nguoi(c)
	out, err := h.svc.GhiAm(c.Request.Context(), personID, id, data)
	tra(c, 201, out, err)
}

func (h handler) nghe(c *gin.Context) {
	id, err := MaGhiChu(c.Param("quick_note_id"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	personID, _ := middleware.Nguoi(c)
	f, mime, err := h.svc.Nghe(c.Request.Context(), personID, id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	defer f.Close()
	stat, err := f.Stat()
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	c.Header("Cache-Control", "no-store")
	c.Header("X-Content-Type-Options", "nosniff")
	c.Header("Content-Type", mime)
	// ServeContent hỗ trợ Range — trình phát âm thanh của trình duyệt đọc từng đoạn.
	http.ServeContent(c.Writer, c.Request, stat.Name(), stat.ModTime(), f)
}
