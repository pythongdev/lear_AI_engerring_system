package tongket

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"context"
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
	r.GET("/owner-periods/dishes", h.docMonKy)
	r.GET("/owner-periods/rhythm", h.docNhipKy)
	r.GET("/owner-periods/supplies", h.docNguyenLieuKy)
	r.GET("/owner-periods/customers", h.docKhachKy)
	r.GET("/owner-periods/operations", h.docVanHanhKy)
	r.GET("/owner-periods/fixes", h.docNenSua)
	r.GET("/owner-periods/expansion", h.docMoRong)
	r.GET("/owner-periods/people", h.docConNguoi)
	r.GET("/owner-periods/finance", h.docTaiChinh)
	r.GET("/owner-periods/accounting", h.docKeToan)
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

func (h handler) docNhinChung(c *gin.Context) { docKyDai(c, h.svc.DocNhinChung) }
func (h handler) docMonKy(c *gin.Context)     { docKyDai(c, h.svc.DocMonKy) }

func (h handler) docNhipKy(c *gin.Context) { docKyDai(c, h.svc.DocNhipKy) }

func (h handler) docNguyenLieuKy(c *gin.Context) { docKyDai(c, h.svc.DocNguyenLieuKy) }

func (h handler) docKhachKy(c *gin.Context) { docKyDai(c, h.svc.DocKhachKy) }

func (h handler) docVanHanhKy(c *gin.Context) { docKyDai(c, h.svc.DocVanHanhKy) }
func (h handler) docNenSua(c *gin.Context)    { docKyDai(c, h.svc.DocNenSua) }
func (h handler) docConNguoi(c *gin.Context)  { docKyDai(c, h.svc.DocConNguoi) }
func (h handler) docTaiChinh(c *gin.Context)  { docKyDai(c, h.svc.DocTaiChinh) }
func (h handler) docKeToan(c *gin.Context)    { docKyDai(c, h.svc.DocKeToan) }
func (h handler) docMoRong(c *gin.Context)    { docKyDai(c, h.svc.DocMoRong) }

// docKyDai là phần chung của mọi cửa đọc theo kỳ: hình của period và date trước, quyền và database sau.
func docKyDai[T any](c *gin.Context, doc func(context.Context, int64, string, string) (T, error)) {
	period, date := c.Query("period"), c.Query("date")
	if err := KiemKy(period, date); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := doc(c.Request.Context(), id, period, date)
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
