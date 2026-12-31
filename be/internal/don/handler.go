package don

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"strings"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/gia"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc: svc}
	r.POST("/preorder-releases", h.nhaHen)
	r.GET("/preorder-reminders", h.nhacHen)
	r.POST("/orders/:sales_order_id/cancellation", h.huy)
	r.POST("/online-orders", h.taoOnline)
	r.POST("/phone-orders", h.taoPhone)
	r.POST("/orders/:sales_order_id/departure", h.roiQuan)
	r.POST("/table-orders", h.taoTaiQuay)
	r.POST("/qr-codes/:code/orders", h.taoQR)
	r.POST("/orders/:sales_order_id/approval", h.duyet)
	r.POST("/orders/:sales_order_id/needed-at", h.doiGioHen)
	r.POST("/orders/:sales_order_id/rejection", h.tuChoi)
	r.POST("/orders/:sales_order_id/urgency", h.danhDauGap)
	r.POST("/orders/:sales_order_id/urgency/clearing", h.boGap)
	r.POST("/table-sessions/:table_session_id/order-line-cuts", h.botMon)
	r.PUT("/order-lines/:order_line_id/takeaway", h.mangVe)
	r.POST("/orders/:sales_order_id/seating", h.vaoBan)
	r.GET("/order-callbacks", h.danhSachGoiLai)
	r.POST("/orders/:sales_order_id/callback", h.daGoi)
	r.GET("/order-intake/status", h.trangThaiNhan)
}

// trangThaiNhan: đường đọc công khai của ADR-153 điểm 2, không cần phiên.
func (h handler) trangThaiNhan(c *gin.Context) {
	out, err := h.svc.TrangThaiNhanDon(c.Request.Context())
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, out)
}

type handler struct{ svc *Service }

func nguoi(c *gin.Context) int64 {
	id, _ := middleware.Nguoi(c)
	return id
}

// docID giữ lời từ chối của apierr.ReadID: không phải số nguyên dương ⇒ 400, field là tên tham số.
func docID(c *gin.Context) (int64, bool) {
	id, err := strconv.ParseInt(c.Param("sales_order_id"), 10, 64)
	if err != nil || id <= 0 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "sales_order_id"})
		return 0, false
	}
	return id, true
}

func (h handler) taoTaiQuay(c *gin.Context) { h.taoHTTP(c, "") }
func (h handler) taoQR(c *gin.Context)      { h.taoHTTP(c, c.Param("code")) }
func (h handler) taoHTTP(c *gin.Context, qr string) {
	var raw map[string]json.RawMessage
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	var yc YeuCauTaiQuay
	// Dấu kiểm trước mọi quyền, gồm cả lỗi kiểu của chính trường ấy.
	if err := json.Unmarshal(raw["submission_code"], &yc.SubmissionCode); err != nil || !submissionPattern.MatchString(yc.SubmissionCode) {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "submission_code"})
		return
	}
	for _, f := range []string{"table_session_id", "dining_table_id"} {
		if _, co := raw[f]; co && (f == "table_session_id" || qr != "") {
			apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: f})
			return
		}
	}
	if qr == "" {
		if err := json.Unmarshal(raw["dining_table_id"], &yc.DiningTableID); err != nil || yc.DiningTableID <= 0 {
			apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "dining_table_id"})
			return
		}
	}
	if err := kiemHinhDong(raw["lines"]); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	if err := json.Unmarshal(raw["lines"], &yc.Lines); err != nil {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "lines"})
		return
	}
	// T-498 (ADR-161): đường QR không đọc danh tính, như khách web — trình duyệt đang đăng nhập tài khoản
	// quán vẫn gọi món như khách; đặt hộ tại quầy (không mã) mới đòi người đứng quầy.
	caller := authz.Caller{QRCode: qr}
	if qr == "" {
		caller.PersonID = nguoi(c)
	}
	out, replay, err := h.svc.Tao(c.Request.Context(), caller, yc)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	status := http.StatusCreated
	if replay {
		status = http.StatusOK
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) taoOnline(c *gin.Context) { h.taoNgoaiBan(c, false) }
func (h handler) taoPhone(c *gin.Context)  { h.taoNgoaiBan(c, true) }
func (h handler) taoNgoaiBan(c *gin.Context, phone bool) {
	var raw map[string]json.RawMessage
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	yc, err := docNgoaiBan(raw, phone)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	// Khách web không đọc danh tính, kể cả yêu cầu có header của người trong quán.
	caller := authz.Caller{Online: true, CustomerToken: authz.CustomerToken(c.Request)}
	if phone {
		caller = authz.Caller{PersonID: nguoi(c)}
	}
	out, replay, err := h.svc.Tao(c.Request.Context(), caller, yc)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	status := http.StatusCreated
	if replay {
		status = http.StatusOK
	}
	apierr.JSON(c.Writer, status, DonMangDi{SalesOrderID: out.SalesOrderID, ChannelCode: out.ChannelCode,
		Status: out.Status, TotalVnd: out.TotalVnd, Lines: out.Lines, LienHe: out.LienHe})
}

func (h handler) duyet(c *gin.Context)  { h.chuyen(c, false) }
func (h handler) tuChoi(c *gin.Context) { h.chuyen(c, true) }

func (h handler) danhDauGap(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	var req struct {
		Reason string `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &req) {
		return
	}
	if req.Reason != "staff" && req.Reason != "late_pickup" {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "reason"})
		return
	}
	out, err := h.svc.DanhDauGapDon(c.Request.Context(), nguoi(c), id, req.Reason)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, out)
}

func (h handler) boGap(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	out, err := h.svc.BoGapDon(c.Request.Context(), nguoi(c), id)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, out)
}

func (h handler) danhSachGoiLai(c *gin.Context) {
	out, err := h.svc.DanhSachGoiLai(c.Request.Context(), nguoi(c))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, map[string]any{"callbacks": out})
}

func (h handler) daGoi(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	var req struct {
		Outcome string `json:"outcome"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &req) {
		return
	}
	if req.Outcome != "reached" && req.Outcome != "no_answer" {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "outcome"})
		return
	}
	out, err := h.svc.GhiDaGoi(c.Request.Context(), nguoi(c), id, req.Outcome)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, out)
}

func (h handler) chuyen(c *gin.Context, tuChoi bool) {
	id, ok := docID(c)
	if !ok {
		return
	}
	den, sessionID, sessionStatus, err := h.svc.Chuyen(c.Request.Context(), nguoi(c), id, tuChoi)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, map[string]any{"sales_order_id": id, "status": den, "table_session_id": sessionID, "table_session_status": sessionStatus})
}

func (h handler) doiGioHen(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	var raw map[string]json.RawMessage
	dec := json.NewDecoder(c.Request.Body)
	if err := dec.Decode(&raw); err != nil || raw == nil || dec.Decode(new(any)) != io.EOF || len(raw) != 1 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "customer_needed_at"})
		return
	}
	value, exists := raw["customer_needed_at"]
	if !exists || strings.TrimSpace(string(value)) == "null" {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "customer_needed_at"})
		return
	}
	var can time.Time
	if err := json.Unmarshal(value, &can); err != nil {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "customer_needed_at"})
		return
	}
	out, err := h.svc.DoiGioHenDon(c.Request.Context(), nguoi(c), id, can)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, out)
}

func (h handler) huy(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	if err := h.svc.HuyDon(c.Request.Context(), nguoi(c), id); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, map[string]any{"sales_order_id": id, "status": "cancelled"})
}

func (h handler) vaoBan(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	var raw map[string]json.RawMessage
	if !apierr.ReadJSON(c.Writer, c.Request, &raw) {
		return
	}
	var yc YeuCauVaoBan
	if err := json.Unmarshal(raw["submission_code"], &yc.SubmissionCode); err != nil {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "submission_code"})
		return
	}
	if err := json.Unmarshal(raw["dining_table_id"], &yc.DiningTableID); err != nil {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "dining_table_id"})
		return
	}
	out, replay, err := h.svc.ChuyenVaoBan(c.Request.Context(), nguoi(c), id, yc)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	status := http.StatusCreated
	if replay {
		status = http.StatusOK
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) roiQuan(c *gin.Context) {
	id, ok := docID(c)
	if !ok {
		return
	}
	if err := h.svc.RoiQuanDon(c.Request.Context(), nguoi(c), id); err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, map[string]any{"sales_order_id": id, "status": "delivering", "table_session_id": nil, "table_session_status": nil})
}

func (h handler) nhaHen(c *gin.Context) {
	// Không có trường đầu vào; thân rỗng hoặc object theo hợp đồng.
	dec := json.NewDecoder(c.Request.Body)
	var body map[string]json.RawMessage
	err := dec.Decode(&body)
	if err != io.EOF && (err != nil || body == nil || dec.Decode(new(any)) != io.EOF) {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest})
		return
	}
	ids, err := h.svc.NhaHenDon(c.Request.Context(), nguoi(c))
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, map[string]any{"released_order_ids": ids})
}

func (h handler) nhacHen(c *gin.Context) {
	preorders, err := h.svc.DocNhacHen(c.Request.Context())
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, map[string]any{"preorders": preorders})
}

// Kiểm hình các dòng trước quyền; tra món, combo và tổ hợp vẫn thuộc gia.Tinh trong giao dịch. Dòng mang
// menu_combo_id là dòng combo: số combo và các suất, mỗi suất có hình như một dòng món (ADR-117 điểm 4).
func kiemHinhDong(raw json.RawMessage) error {
	type dongMon struct {
		MenuItemID *int64    `json:"menu_item_id"`
		Quantity   *int32    `json:"quantity"`
		OptionIDs  *[]*int64 `json:"option_ids"`
	}
	var lines []struct {
		dongMon
		MenuComboID *int64     `json:"menu_combo_id"`
		Portions    *[]dongMon `json:"portions"`
	}
	if err := json.Unmarshal(raw, &lines); err != nil || len(lines) == 0 {
		return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "lines"}
	}
	hinhMon := func(d dongMon, coMon bool) string {
		switch {
		case coMon && d.MenuItemID == nil:
			return "menu_item_id"
		case d.Quantity == nil || *d.Quantity <= 0:
			return "quantity"
		case !coMon:
			return ""
		case d.OptionIDs == nil:
			return "option_ids"
		}
		for _, id := range *d.OptionIDs {
			if id == nil {
				return "option_ids"
			}
		}
		return ""
	}
	for i, line := range lines {
		field := ""
		if line.MenuComboID == nil {
			field = hinhMon(line.dongMon, true)
		} else if field = hinhMon(line.dongMon, false); field == "" {
			if line.Portions == nil || len(*line.Portions) == 0 {
				field = "portions"
			}
			for j := 0; field == "" && j < len(*line.Portions); j++ {
				if f := hinhMon((*line.Portions)[j], true); f != "" {
					field = fmt.Sprintf("portions[%d].%s", j, f)
				}
			}
		}
		if field != "" {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: fmt.Sprintf("lines[%d].%s", i, field)}
		}
	}
	return nil
}

func docNgoaiBan(raw map[string]json.RawMessage, phone bool) (YeuCauTaiQuay, error) {
	var yc YeuCauTaiQuay
	sai := func(field string) (YeuCauTaiQuay, error) {
		return yc, apierr.Error{Code: apierr.CodeInvalidRequest, Field: field}
	}
	if err := json.Unmarshal(raw["submission_code"], &yc.SubmissionCode); err != nil || !submissionPattern.MatchString(yc.SubmissionCode) {
		return sai("submission_code")
	}
	for _, f := range []string{"dining_table_id", "table_session_id"} {
		if _, co := raw[f]; co {
			return sai(f)
		}
	}
	var lh LienHe
	if phone {
		yc.kenh = "phone_preorder"
		if err := json.Unmarshal(raw["handover_code"], &lh.HandoverCode); err != nil || (lh.HandoverCode != "door_delivery" && lh.HandoverCode != "shop_pickup") {
			return sai("handover_code")
		}
	} else {
		if err := json.Unmarshal(raw["channel_code"], &yc.kenh); err != nil || (yc.kenh != "delivery" && yc.kenh != "pickup") {
			return sai("channel_code")
		}
		lh.HandoverCode = "shop_pickup"
		if yc.kenh == "delivery" {
			lh.HandoverCode = "door_delivery"
		}
	}
	if err := json.Unmarshal(raw["customer_phone"], &lh.CustomerPhone); err != nil || strings.TrimSpace(lh.CustomerPhone) == "" {
		return sai("customer_phone")
	}
	if v, co := raw["delivery_address"]; co {
		if err := json.Unmarshal(v, &lh.DeliveryAddress); err != nil {
			return sai("delivery_address")
		}
	}
	if lh.HandoverCode == "door_delivery" && (lh.DeliveryAddress == nil || strings.TrimSpace(*lh.DeliveryAddress) == "") {
		return sai("delivery_address")
	}
	if v, co := raw["customer_needed_at"]; co {
		// time.Time.UnmarshalJSON đòi RFC 3339 có độ lệch múi giờ.
		if err := json.Unmarshal(v, &lh.CustomerNeededAt); err != nil {
			return sai("customer_needed_at")
		}
		// PostgreSQL giữ mốc tới micro giây; cắt ngay ở đây để lần gửi lại so đúng với mốc đã ghi.
		if lh.CustomerNeededAt != nil {
			moc := lh.CustomerNeededAt.Add(-time.Duration(lh.CustomerNeededAt.Nanosecond() % 1000))
			lh.CustomerNeededAt = &moc
		}
	}
	if (phone || yc.kenh == "pickup") && lh.CustomerNeededAt == nil {
		return sai("customer_needed_at")
	}
	for _, f := range []struct {
		name  string
		value **string
	}{{"customer_name", &lh.CustomerName}, {"contact_note", &lh.ContactNote}} {
		if v, co := raw[f.name]; co {
			if err := json.Unmarshal(v, f.value); err != nil {
				return sai(f.name)
			}
		}
	}
	if err := kiemHinhDong(raw["lines"]); err != nil {
		return yc, err
	}
	var lines []gia.DongYeuCau
	if err := json.Unmarshal(raw["lines"], &lines); err != nil || len(lines) == 0 {
		return sai("lines")
	}
	yc.Lines = make([]DongGoi, len(lines))
	for i, line := range lines {
		yc.Lines[i].DongYeuCau = line
	}
	yc.ngoaiBan = &lh
	return yc, nil
}

// KiemHinhDong dùng cùng phép kiểm dòng cho cửa nhập bù (items); tra giá ở service.
func KiemHinhDong(raw json.RawMessage) error { return kiemHinhDong(raw) }

func docSo(c *gin.Context, ten string) (int64, bool) {
	id, err := strconv.ParseInt(c.Param(ten), 10, 64)
	if err != nil || id <= 0 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: ten})
		return 0, false
	}
	return id, true
}

func (h handler) botMon(c *gin.Context) {
	id, ok := docSo(c, "table_session_id")
	if !ok {
		return
	}
	var yc YeuCauBot
	if !apierr.ReadJSON(c.Writer, c.Request, &yc) {
		return
	}
	out, replay, err := h.svc.BotMonCuaBan(c.Request.Context(), nguoi(c), id, yc)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	status := http.StatusCreated
	if replay {
		status = http.StatusOK
	}
	apierr.JSON(c.Writer, status, out)
}

func (h handler) mangVe(c *gin.Context) {
	id, ok := docSo(c, "order_line_id")
	if !ok {
		return
	}
	var raw struct {
		IsTakeaway *bool `json:"is_takeaway"`
	}
	dec := json.NewDecoder(c.Request.Body)
	if err := dec.Decode(&raw); err != nil || raw.IsTakeaway == nil || dec.Decode(new(any)) != io.EOF {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "is_takeaway"})
		return
	}
	out, err := h.svc.DoiMangVe(c.Request.Context(), nguoi(c), id, *raw.IsTakeaway)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, http.StatusOK, out)
}
