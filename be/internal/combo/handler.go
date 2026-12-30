package combo

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/anh"
	"context"
	"encoding/json"
	"fmt"
	"github.com/gin-gonic/gin"
	"net/http"
	"strconv"
	"strings"
)

func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc}
	r.GET("/menu-combos", h.doc)
	r.POST("/menu-combos", h.them)
	r.GET("/menu-combos/surcharge-suggestions", h.goiYMuc)
	r.GET("/menu-combos/price-reviews", h.xemGia)
	r.POST("/menu-combos/:menu_combo_id/price-keeping", h.giuGia)
	r.POST("/menu-combos/:menu_combo_id/price-keeping/:menu_combo_price_decision_id/undoing", h.hoanTacGiuGia)
	r.PUT("/menu-combos/:menu_combo_id", h.capNhat)
	r.PUT("/menu-combos/:menu_combo_id/image", h.capNhatAnh)
	r.GET("/menu-combos/:menu_combo_id/image", h.docAnh)
	r.PUT("/menu-combos/:menu_combo_id/price", h.doiGia)
	r.POST("/menu-combos/:menu_combo_id/hiding", h.an)
	r.POST("/menu-combos/:menu_combo_id/unhiding", h.hienLai)
	r.PUT("/menu-combos/:menu_combo_id/surcharges", h.datMuc)
}

type handler struct{ svc *Service }

func nguoi(c *gin.Context) int64 { id, _ := middleware.Nguoi(c); return id }
func sai(c *gin.Context, field string) {
	apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: field})
}
func tra(c *gin.Context, status int, out any, err error) {
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	apierr.JSON(c.Writer, status, out)
}
func ma(c *gin.Context, field string) (int64, bool) {
	id, e := strconv.ParseInt(c.Param(field), 10, 64)
	if e != nil || id <= 0 {
		sai(c, field)
		return 0, false
	}
	return id, true
}

// Đọc giá riêng để số lẻ mang field=price_vnd, còn sai kiểu JSON là invalid_request.
func docGia(c *gin.Context, raw json.RawMessage) (int64, bool) {
	if len(raw) == 0 || string(raw) == "null" {
		sai(c, "price_vnd")
		return 0, false
	}
	if raw[0] == '"' {
		sai(c, "")
		return 0, false
	}
	var n json.Number
	if e := json.Unmarshal(raw, &n); e != nil {
		sai(c, "")
		return 0, false
	}
	gia, e := n.Int64()
	if e != nil || gia <= 0 {
		sai(c, "price_vnd")
		return 0, false
	}
	return gia, true
}
func (h handler) them(c *gin.Context) {
	var p struct {
		Name  string          `json:"name"`
		Price json.RawMessage `json:"price_vnd"`
		Items []ThanhPhan     `json:"items"`
		// Vắng hay rỗng là chưa đặt mức nào: mọi lựa chọn cộng 0đ (§8.9 lượt tám).
		Surcharges []mucTho `json:"surcharges"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Name = strings.TrimSpace(p.Name)
	if p.Name == "" {
		sai(c, "name")
		return
	}
	gia, ok := docGia(c, p.Price)
	if !ok {
		return
	}
	if len(p.Items) == 0 {
		sai(c, "items")
		return
	}
	seen := map[int64]bool{}
	for i, item := range p.Items {
		if item.MenuItemID <= 0 {
			sai(c, fmt.Sprintf("items[%d].menu_item_id", i))
			return
		}
		if item.Quantity <= 0 {
			sai(c, fmt.Sprintf("items[%d].quantity", i))
			return
		}
		if seen[item.MenuItemID] {
			sai(c, fmt.Sprintf("items[%d].menu_item_id", i))
			return
		}
		seen[item.MenuItemID] = true
	}
	muc, ok := docCacMuc(c, p.Surcharges)
	if !ok {
		return
	}
	out, e := h.svc.Them(c.Request.Context(), nguoi(c), p.Name, gia, p.Items, muc)
	tra(c, 201, out, e)
}
func (h handler) capNhat(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	var p struct {
		Name   string          `json:"name"`
		Price  json.RawMessage `json:"price_vnd"`
		Items  []ThanhPhan     `json:"items"`
		Reason string          `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Name = strings.TrimSpace(p.Name)
	if p.Name == "" {
		sai(c, "name")
		return
	}
	gia, ok := docGia(c, p.Price)
	if !ok {
		return
	}
	if len(p.Items) == 0 {
		sai(c, "items")
		return
	}
	seen := map[int64]bool{}
	for i, item := range p.Items {
		if item.MenuItemID <= 0 {
			sai(c, fmt.Sprintf("items[%d].menu_item_id", i))
			return
		}
		if item.Quantity <= 0 {
			sai(c, fmt.Sprintf("items[%d].quantity", i))
			return
		}
		if seen[item.MenuItemID] {
			sai(c, fmt.Sprintf("items[%d].menu_item_id", i))
			return
		}
		seen[item.MenuItemID] = true
	}
	p.Reason = strings.TrimSpace(p.Reason)
	if p.Reason == "" {
		sai(c, "reason")
		return
	}
	out, e := h.svc.CapNhat(c.Request.Context(), nguoi(c), id, p.Name, gia, p.Items, p.Reason)
	tra(c, 200, out, e)
}
func (h handler) doiGia(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	var p struct {
		Price  json.RawMessage `json:"price_vnd"`
		Reason string          `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	gia, ok := docGia(c, p.Price)
	if !ok {
		return
	}
	p.Reason = strings.TrimSpace(p.Reason)
	if p.Reason == "" {
		sai(c, "reason")
		return
	}
	out, e := h.svc.DoiGia(c.Request.Context(), nguoi(c), id, gia, p.Reason)
	tra(c, 200, out, e)
}
func (h handler) an(c *gin.Context)      { h.doiAn(c, true, h.svc.An) }
func (h handler) hienLai(c *gin.Context) { h.doiAn(c, false, h.svc.HienLai) }

// Hiện lại lần đầu không cần lý do, mà lần nào thì chỉ biết sau khi khoá dòng: để cửa xét.
func (h handler) doiAn(c *gin.Context, canLyDo bool, lam func(context.Context, int64, int64, string) (MenuCombo, error)) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	var p struct {
		Reason string `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Reason = strings.TrimSpace(p.Reason)
	if canLyDo && p.Reason == "" {
		sai(c, "reason")
		return
	}
	out, e := lam(c.Request.Context(), nguoi(c), id, p.Reason)
	tra(c, 200, out, e)
}
func (h handler) goiYMuc(c *gin.Context) {
	out, e := h.svc.GoiYMuc(c.Request.Context(), nguoi(c))
	tra(c, 200, out, e)
}
func (h handler) doc(c *gin.Context) {
	kemAn := false
	if raw, co := c.GetQueryArray("include_hidden"); co {
		if raw[0] != "true" && raw[0] != "false" {
			sai(c, "include_hidden")
			return
		}
		kemAn = raw[0] == "true"
	}
	out, e := h.svc.Doc(c.Request.Context(), nguoi(c), kemAn)
	tra(c, 200, out, e)
}

// docMuc đọc một mức nguyên đồng ≥ 0; thiếu, null, lẻ hay âm mang field của phần tử, sai kiểu JSON là invalid_request.
func docMuc(c *gin.Context, raw json.RawMessage, field string) (int64, bool) {
	if len(raw) == 0 || string(raw) == "null" {
		sai(c, field)
		return 0, false
	}
	if raw[0] == '"' {
		sai(c, "")
		return 0, false
	}
	var n json.Number
	if e := json.Unmarshal(raw, &n); e != nil {
		sai(c, "")
		return 0, false
	}
	muc, e := n.Int64()
	if e != nil || muc < 0 {
		sai(c, field)
		return 0, false
	}
	return muc, true
}

type mucTho struct {
	MenuItemID   int64           `json:"menu_item_id"`
	MenuOptionID int64           `json:"menu_option_id"`
	Surcharge    json.RawMessage `json:"surcharge_vnd"`
}

// docCacMuc kiểm hình từng mức theo thứ tự gửi; dùng chung cho lập combo và đặt mức.
func docCacMuc(c *gin.Context, tho []mucTho) ([]MucDat, bool) {
	cac := make([]MucDat, 0, len(tho))
	seen := map[[2]int64]bool{}
	for i, m := range tho {
		if m.MenuItemID <= 0 {
			sai(c, fmt.Sprintf("surcharges[%d].menu_item_id", i))
			return nil, false
		}
		if m.MenuOptionID <= 0 {
			sai(c, fmt.Sprintf("surcharges[%d].menu_option_id", i))
			return nil, false
		}
		muc, ok := docMuc(c, m.Surcharge, fmt.Sprintf("surcharges[%d].surcharge_vnd", i))
		if !ok {
			return nil, false
		}
		cap := [2]int64{m.MenuItemID, m.MenuOptionID}
		if seen[cap] {
			sai(c, fmt.Sprintf("surcharges[%d].menu_option_id", i))
			return nil, false
		}
		seen[cap] = true
		cac = append(cac, MucDat{MenuItemID: m.MenuItemID, MenuOptionID: m.MenuOptionID, SurchargeVND: muc})
	}
	return cac, true
}
func (h handler) datMuc(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	var p struct {
		Reason     string   `json:"reason"`
		Surcharges []mucTho `json:"surcharges"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Reason = strings.TrimSpace(p.Reason)
	if p.Reason == "" {
		sai(c, "reason")
		return
	}
	if len(p.Surcharges) == 0 {
		sai(c, "surcharges")
		return
	}
	cac, ok := docCacMuc(c, p.Surcharges)
	if !ok {
		return
	}
	out, e := h.svc.DatMuc(c.Request.Context(), nguoi(c), id, p.Reason, cac)
	tra(c, 200, out, e)
}

func (h handler) capNhatAnh(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	data, ext, reason, err := anh.DocTaiLen(c.Writer, c.Request)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	out, err := h.svc.CapNhatAnh(c.Request.Context(), nguoi(c), id, reason, data, ext)
	if err != nil {
		apierr.WriteError(c.Writer, err)
		return
	}
	tra(c, 200, struct {
		MenuComboID int64  `json:"menu_combo_id"`
		ImageURL    string `json:"image_url"`
	}{out.ID, *out.ImageURL}, nil)
}
func (h handler) docAnh(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	f, mime, err := h.svc.DocAnh(c.Request.Context(), id)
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
	http.ServeContent(c.Writer, c.Request, stat.Name(), stat.ModTime(), f)
}

func (h handler) xemGia(c *gin.Context) {
	out, e := h.svc.XemGia(c.Request.Context(), nguoi(c))
	tra(c, 200, out, e)
}
func (h handler) giuGia(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	var p struct {
		ReviewCode string `json:"review_code"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	if p.ReviewCode == "" {
		sai(c, "review_code")
		return
	}
	out, e := h.svc.GiuGiaCu(c.Request.Context(), nguoi(c), id, p.ReviewCode)
	tra(c, 201, out, e)
}
func (h handler) hoanTacGiuGia(c *gin.Context) {
	id, ok := ma(c, "menu_combo_id")
	if !ok {
		return
	}
	lan, ok := ma(c, "menu_combo_price_decision_id")
	if !ok {
		return
	}
	out, e := h.svc.HoanTacGiuGia(c.Request.Context(), nguoi(c), id, lan)
	tra(c, 201, out, e)
}
