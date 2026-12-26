package tongket

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
	"time"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc: svc}
	r.GET("/sale-days/:sale_date/summary", h.doc)
	r.GET("/sale-days/:sale_date/profit", h.docLoiLai)
	r.GET("/owner-period-summary", h.docKy)
	r.GET("/next-day-prep", h.docNgayMai)
	r.GET("/owner-periods/overview", h.docNhinChung)
}

type handler struct{ svc *Service }

func (h handler) docKy(c *gin.Context) {
	period := c.Query("period")
	if err := kiemPeriod(period); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocKy(c.Request.Context(), id, period)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) docNhinChung(c *gin.Context) {
	period, date := c.Query("period"), c.Query("date")
	if err := KiemKy(period, date); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocNhinChung(c.Request.Context(), id, period, date)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) docNgayMai(c *gin.Context) {
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocNgayMai(c.Request.Context(), id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

// ngayBan kiểm hình ngày trên đường dẫn trước mọi thứ khác; sai thì đã trả lời lỗi.
func ngayBan(c *gin.Context) (string, bool) {
	ngay := c.Param("sale_date")
	d, err := time.Parse("2006-01-02", ngay)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != ngay {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "sale_date"})
		return "", false
	}
	return ngay, true
}

func (h handler) docLoiLai(c *gin.Context) {
	ngay, ok := ngayBan(c)
	if !ok {
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocLoiLai(c.Request.Context(), id, ngay)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) doc(c *gin.Context) {
	ngay, ok := ngayBan(c)
	if !ok {
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), id, ngay)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}
