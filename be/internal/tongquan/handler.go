package tongquan

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
	"time"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc: svc}
	r.GET("/owner-overview", h.doc)
	r.GET("/owner-day-proposals", h.docDeXuatNgay)
	r.GET("/service-board", h.docBang)
	r.GET("/order-line-cuts", h.docBotMon)
	r.GET("/qr-codes/:code/progress", h.theoDoi)
	r.GET("/daily-minimums/:sale_date", h.docToiThieu)
	r.PUT("/daily-minimums/:sale_date", h.dat)
	r.POST("/workers-present-declarations", h.khai)
	r.GET("/workers-present", h.docNguoi)
}

type handler struct{ svc *Service }

func (h handler) theoDoi(c *gin.Context) {
	out, err := h.svc.TheoDoi(c.Request.Context(), c.Param("code"))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) doc(c *gin.Context) {
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.Doc(c.Request.Context(), id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) docDeXuatNgay(c *gin.Context) {
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocDeXuatNgay(c.Request.Context(), id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

// ngayHopLe đọc sale_date của đường gọi; sai hình thì đã ghi lời từ chối.
func ngayHopLe(c *gin.Context) (string, bool) {
	return ngayDung(c, c.Param("sale_date"))
}

func ngayDung(c *gin.Context, ngay string) (string, bool) {
	d, err := time.Parse("2006-01-02", ngay)
	if err != nil || d.Year() < 1 || d.Format("2006-01-02") != ngay {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "sale_date"})
		return "", false
	}
	return ngay, true
}

func (h handler) docToiThieu(c *gin.Context) {
	ngay, ok := ngayHopLe(c)
	if !ok {
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocToiThieu(c.Request.Context(), id, ngay)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) dat(c *gin.Context) {
	ngay, ok := ngayHopLe(c)
	if !ok {
		return
	}
	var p ToiThieuInput
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	if p.MinimumBanh <= 0 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "minimum_banh"})
		return
	}
	if p.MinimumWorkers <= 0 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "minimum_workers"})
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.Dat(c.Request.Context(), id, ngay, p)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

// khai kiểm hình trước quyền: số thiếu, không nguyên, tràn int32 hay ≤ 0 đều là invalid_request.
func (h handler) khai(c *gin.Context) {
	var p KhaiNguoiInput
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	if p.WorkerCount == nil || *p.WorkerCount <= 0 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "worker_count"})
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.Khai(c.Request.Context(), id, *p.WorkerCount)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 201, out)
}

func (h handler) docNguoi(c *gin.Context) {
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocNguoi(c.Request.Context(), id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) docBang(c *gin.Context) {
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocBang(c.Request.Context(), id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) docBotMon(c *gin.Context) {
	ngay, ok := ngayDung(c, c.Query("sale_date"))
	if !ok {
		return
	}
	id, _ := middleware.Nguoi(c)
	out, err := h.svc.DocBotMon(c.Request.Context(), id, ngay)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}
