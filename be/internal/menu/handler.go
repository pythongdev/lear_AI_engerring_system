package menu

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"slices"
	"strconv"
	"strings"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/middleware"
	"github.com/gin-gonic/gin"
)

// Routes: hình yêu cầu kiểm trước quyền; trạng thái chỉ đọc sau khi đã qua authz.Run (trong service).
func Routes(r *gin.Engine, svc *Service) {
	h := handler{svc: svc}
	r.POST("/menu-items", h.themMon)
	r.POST("/menu-items/:menu_item_id/components", h.themThanhPhanMon)
	r.PUT("/menu-items/:menu_item_id/components", h.datThanhPhan)
	r.POST("/menu-items/:menu_item_id/option-groups", h.ganNhom)
	r.PUT("/menu-items/:menu_item_id/option-groups", h.datNhom)
	r.POST("/menu-components/:menu_component_id/stations", h.ganTram)
	r.PUT("/menu-components/:menu_component_id/stations", h.datTram)
	r.PUT("/menu-items/:menu_item_id", h.doiTenMon)
	r.PUT("/menu-items/:menu_item_id/image", h.capNhatAnh)
	r.GET("/menu-items/:menu_item_id/image", h.docAnh)
	r.PUT("/menu-components/:menu_component_id/base-price", h.doiGiaThanhPhan)
	r.PUT("/menu-options/:menu_option_id", h.doiTenLuaChon)
	r.PUT("/menu-options/:menu_option_id/surcharge", h.doiPhuThu)
	r.PUT("/menu-items/:menu_item_id/components/:menu_component_id", h.suaThanhPhan)
	r.POST("/menu-items/:menu_item_id/discontinuation", h.ngungBan)
	r.POST("/menu-items/:menu_item_id/resumption", h.banLai)
	r.GET("/option-groups", h.docNhom)
	r.POST("/option-groups/:option_group_id/options", h.themLuaChon)
	r.POST("/menu-options/:menu_option_id/hiding", h.anLuaChon)
	r.POST("/menu-options/:menu_option_id/unhiding", h.boAnLuaChon)
}

type handler struct {
	svc *Service
}

func (h handler) capNhatAnh(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, (5<<20)+(1<<20))
	err := c.Request.ParseMultipartForm(1 << 20)
	if c.Request.MultipartForm != nil {
		defer c.Request.MultipartForm.RemoveAll()
	}
	if err != nil {
		var large *http.MaxBytesError
		if errors.As(err, &large) {
			apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeFileTooLarge})
		} else {
			saiTruong(c, "")
		}
		return
	}
	form := c.Request.MultipartForm
	files := form.File["file"]
	if len(files) != 1 || files[0].Size == 0 {
		saiTruong(c, "file")
		return
	}
	if files[0].Size > 5<<20 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeFileTooLarge})
		return
	}
	reason := ""
	if v := form.Value["reason"]; len(v) == 1 {
		reason = strings.TrimSpace(v[0])
	}
	if !coLyDo(c, reason) {
		return
	}
	f, err := files[0].Open()
	if err != nil {
		writeErr(c, err)
		return
	}
	defer f.Close()
	data, err := io.ReadAll(io.LimitReader(f, (5<<20)+1))
	if err != nil {
		writeErr(c, err)
		return
	}
	if len(data) > 5<<20 {
		apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeFileTooLarge})
		return
	}
	ext := ""
	switch http.DetectContentType(data) {
	case "image/jpeg":
		ext = ".jpg"
	case "image/png":
		ext = ".png"
	case "image/webp":
		ext = ".webp"
	}
	if ext == "" {
		saiTruong(c, "file")
		return
	}
	if err = h.svc.CapNhatAnh(c.Request.Context(), nguoi(c), id, reason, data, ext); err != nil {
		writeErr(c, err)
		return
	}
	traVe(c, nil, struct {
		MenuItemID int64  `json:"menu_item_id"`
		ImageURL   string `json:"image_url"`
	}{id, "/menu-items/" + strconv.FormatInt(id, 10) + "/image"})
}

func (h handler) docAnh(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	f, mime, err := h.svc.DocAnh(c.Request.Context(), id)
	if err != nil {
		writeErr(c, err)
		return
	}
	defer f.Close()
	stat, err := f.Stat()
	if err != nil {
		writeErr(c, err)
		return
	}
	c.Header("Cache-Control", "no-store")
	c.Header("X-Content-Type-Options", "nosniff")
	c.Header("Content-Type", mime)
	// ServeContent hỗ trợ HEAD/Range; ảnh luôn được đọc từ khoá hiện hành của DB.
	http.ServeContent(c.Writer, c.Request, stat.Name(), stat.ModTime(), f)
}

func (h handler) doiGiaThanhPhan(c *gin.Context) {
	id, ok := docID(c, "menu_component_id")
	if !ok {
		return
	}
	var yc struct {
		BasePriceVnd *int64 `json:"base_price_vnd"`
		Reason       string `json:"reason"`
	}
	if !docJSON(c, &yc) {
		return
	}
	if yc.BasePriceVnd == nil || *yc.BasePriceVnd < 0 {
		saiTruong(c, "base_price_vnd")
		return
	}
	if !coLyDo(c, yc.Reason) {
		return
	}
	kq, err := h.svc.DoiGiaThanhPhan(c.Request.Context(), nguoi(c), id, *yc.BasePriceVnd, yc.Reason)
	traVe(c, err, struct {
		MenuComponentID int64 `json:"menu_component_id"`
		BasePriceVnd    int64 `json:"base_price_vnd"`
	}{kq.MenuComponentID, kq.BasePriceVnd})
}

func (h handler) doiPhuThu(c *gin.Context) {
	id, ok := docID(c, "menu_option_id")
	if !ok {
		return
	}
	var yc struct {
		SurchargeVnd *int64 `json:"surcharge_vnd"`
		Reason       string `json:"reason"`
	}
	if !docJSON(c, &yc) {
		return
	}
	if yc.SurchargeVnd == nil || *yc.SurchargeVnd < 0 {
		saiTruong(c, "surcharge_vnd")
		return
	}
	if !coLyDo(c, yc.Reason) {
		return
	}
	kq, err := h.svc.DoiPhuThu(c.Request.Context(), nguoi(c), id, *yc.SurchargeVnd, yc.Reason)
	traVe(c, err, struct {
		MenuOptionID int64 `json:"menu_option_id"`
		SurchargeVnd int64 `json:"surcharge_vnd"`
	}{kq.MenuOptionID, kq.SurchargeVnd})
}

func (h handler) suaThanhPhan(c *gin.Context) {
	monID, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	tpID, ok := docID(c, "menu_component_id")
	if !ok {
		return
	}
	var yc struct {
		Quantity *int32 `json:"quantity"`
		Reason   string `json:"reason"`
	}
	if !docJSON(c, &yc) {
		return
	}
	if yc.Quantity == nil || *yc.Quantity < 1 {
		saiTruong(c, "quantity")
		return
	}
	if !coLyDo(c, yc.Reason) {
		return
	}
	kq, err := h.svc.SuaThanhPhan(c.Request.Context(), nguoi(c), monID, tpID, *yc.Quantity, yc.Reason)
	traVe(c, err, struct {
		MenuItemID      int64 `json:"menu_item_id"`
		MenuComponentID int64 `json:"menu_component_id"`
		Quantity        int32 `json:"quantity"`
	}{kq.MenuItemID, kq.MenuComponentID, kq.Quantity})
}

func (h handler) ngungBan(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var yc struct {
		Reason string `json:"reason"`
	}
	if !docJSON(c, &yc) {
		return
	}
	if !coLyDo(c, yc.Reason) {
		return
	}
	kq, err := h.svc.NgungBan(c.Request.Context(), nguoi(c), id, yc.Reason)
	traVe(c, err, struct {
		MenuItemID     int64  `json:"menu_item_id"`
		DiscontinuedAt string `json:"discontinued_at"`
	}{kq.MenuItemID, kq.DiscontinuedAt})
}

// nguoi: không có người thì 0 — authz.Run trả unauthenticated.
func nguoi(c *gin.Context) int64 {
	id, _ := middleware.Nguoi(c)
	return id
}

func coLyDo(c *gin.Context, lyDo string) bool {
	if strings.TrimSpace(lyDo) == "" {
		saiTruong(c, "reason")
		return false
	}
	return true
}

func traVe(c *gin.Context, err error, out any) {
	if err != nil {
		writeErr(c, err)
		return
	}
	c.Writer.Header().Set("Content-Type", "application/json")
	c.Writer.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(c.Writer).Encode(out)
}

func docID(c *gin.Context, field string) (int64, bool) {
	id, err := strconv.ParseInt(c.Param(field), 10, 64)
	if err != nil || id <= 0 {
		saiTruong(c, field)
		return 0, false
	}
	return id, true
}

func docJSON(c *gin.Context, out any) bool {
	dec := json.NewDecoder(c.Request.Body)
	if err := dec.Decode(out); err != nil {
		saiTruong(c, "")
		return false
	}
	if err := dec.Decode(new(any)); err != io.EOF {
		saiTruong(c, "")
		return false
	}
	return true
}

func saiTruong(c *gin.Context, field string) {
	apierr.Write(c.Writer, apierr.Error{Code: apierr.CodeInvalidRequest, Field: field})
}

func writeErr(c *gin.Context, err error) {
	var e apierr.Error
	if errors.As(err, &e) {
		apierr.Write(c.Writer, e)
		return
	}
	e, name := apierr.FromDB(err)
	if e.Code == apierr.CodeInternalError {
		log.Printf("menu: lỗi hệ thống, request %s (tên từ chối %q): %v", c.Writer.Header().Get(apierr.HeaderMaRequest), name, err)
	}
	apierr.Write(c.Writer, e)
}

func (h handler) themMon(c *gin.Context) {
	var p struct {
		Name           string         `json:"name"`
		MenuCategoryID int64          `json:"menu_category_id"`
		Components     []ThanhPhanMoi `json:"components"`
		OptionGroupIDs []int64        `json:"option_group_ids"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Name = strings.TrimSpace(p.Name)
	if p.Name == "" {
		saiTruong(c, "name")
		return
	}
	if p.MenuCategoryID <= 0 {
		saiTruong(c, "menu_category_id")
		return
	}
	if len(p.Components) == 0 {
		saiTruong(c, "components")
		return
	}
	dungLai := map[int64]bool{}
	for i := range p.Components {
		p.Components[i].Name = strings.TrimSpace(p.Components[i].Name)
		tp := p.Components[i]
		field := ""
		if tp.MenuComponentID != nil {
			id := *tp.MenuComponentID
			switch {
			// Dùng lại thì giá, nhân và trạm là của thành phần đang có; gửi kèm là hai ý trái nhau.
			case id <= 0, dungLai[id], tp.Name != "", tp.BasePriceVnd != nil, tp.TakesFilling != nil, tp.StationCodes != nil:
				field = "menu_component_id"
			case tp.Quantity < 1:
				field = "quantity"
			}
			dungLai[id] = true
		} else {
			switch {
			case tp.Name == "":
				field = "name"
			case tp.BasePriceVnd == nil || *tp.BasePriceVnd < 0:
				field = "base_price_vnd"
			case tp.Quantity < 1:
				field = "quantity"
			case tp.TakesFilling == nil:
				field = "takes_filling"
			case !tramHopLe(tp.StationCodes):
				field = "station_codes"
			}
		}
		if field != "" {
			saiTruong(c, fmt.Sprintf("components[%d].%s", i, field))
			return
		}
	}
	if !maHopLe(p.OptionGroupIDs) {
		saiTruong(c, "option_group_ids")
		return
	}
	out, e := h.svc.ThemMon(c.Request.Context(), nguoi(c), p.Name, p.MenuCategoryID, p.Components, p.OptionGroupIDs)
	if e != nil {
		writeErr(c, e)
		return
	}
	apierr.JSON(c.Writer, 201, out)
}

// tramHopLe: ít nhất một trạm, đều trong năm trạm của quán (shop-facts §3), không trùng.
func tramHopLe(cac []string) bool {
	da := map[string]bool{}
	for _, t := range cac {
		switch t {
		case "quay", "trang_banh", "gap_banh", "canh", "don_ban":
		default:
			return false
		}
		if da[t] {
			return false
		}
		da[t] = true
	}
	return len(cac) > 0
}

// maHopLe: mã dương, không trùng; danh sách rỗng vẫn hợp lệ.
func maHopLe(cac []int64) bool {
	da := map[int64]bool{}
	for _, id := range cac {
		if id <= 0 || da[id] {
			return false
		}
		da[id] = true
	}
	return true
}

func (h handler) ganNhom(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var p struct {
		OptionGroupIDs []int64 `json:"option_group_ids"`
		Reason         string  `json:"reason"`
	}
	if !docJSON(c, &p) {
		return
	}
	if len(p.OptionGroupIDs) == 0 || !maHopLe(p.OptionGroupIDs) {
		saiTruong(c, "option_group_ids")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, err := h.svc.GanNhom(c.Request.Context(), nguoi(c), id, p.OptionGroupIDs, p.Reason)
	if err != nil {
		writeErr(c, err)
		return
	}
	apierr.JSON(c.Writer, 201, out)
}

func (h handler) ganTram(c *gin.Context) {
	id, ok := docID(c, "menu_component_id")
	if !ok {
		return
	}
	var p struct {
		StationCodes []string `json:"station_codes"`
		Reason       string   `json:"reason"`
	}
	if !docJSON(c, &p) {
		return
	}
	if !tramHopLe(p.StationCodes) {
		saiTruong(c, "station_codes")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, err := h.svc.GanTram(c.Request.Context(), nguoi(c), id, p.StationCodes, p.Reason)
	if err != nil {
		writeErr(c, err)
		return
	}
	apierr.JSON(c.Writer, 201, out)
}

func (h handler) doiTenMon(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var p struct {
		Name   string `json:"name"`
		Reason string `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Name = strings.TrimSpace(p.Name)
	p.Reason = strings.TrimSpace(p.Reason)
	if p.Name == "" {
		saiTruong(c, "name")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, e := h.svc.DoiTenMon(c.Request.Context(), nguoi(c), id, p.Name, p.Reason)
	traVe(c, e, out)
}

func (h handler) doiTenLuaChon(c *gin.Context) {
	id, ok := docID(c, "menu_option_id")
	if !ok {
		return
	}
	var p struct {
		Name   string `json:"name"`
		Reason string `json:"reason"`
	}
	if !apierr.ReadJSON(c.Writer, c.Request, &p) {
		return
	}
	p.Name = strings.TrimSpace(p.Name)
	p.Reason = strings.TrimSpace(p.Reason)
	if p.Name == "" {
		saiTruong(c, "name")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, e := h.svc.DoiTenLuaChon(c.Request.Context(), nguoi(c), id, p.Name, p.Reason)
	traVe(c, e, out)
}

// --- T-210: topping ---------------------------------------------------------------------------

func (h handler) docNhom(c *gin.Context) {
	out, err := h.svc.DocNhom(c.Request.Context(), nguoi(c))
	traVe(c, err, struct {
		OptionGroups []NhomLuaChon `json:"option_groups"`
	}{out})
}

func (h handler) themLuaChon(c *gin.Context) {
	nhom, ok := docID(c, "option_group_id")
	if !ok {
		return
	}
	var yc struct {
		Name                  string  `json:"name"`
		SurchargeVnd          *int64  `json:"surcharge_vnd"`
		EnablesOptionGroupIDs []int64 `json:"enables_option_group_ids"`
	}
	if !docJSON(c, &yc) {
		return
	}
	yc.Name = strings.TrimSpace(yc.Name)
	if yc.Name == "" {
		saiTruong(c, "name")
		return
	}
	if yc.SurchargeVnd == nil || *yc.SurchargeVnd < 0 {
		saiTruong(c, "surcharge_vnd")
		return
	}
	if yc.EnablesOptionGroupIDs == nil {
		yc.EnablesOptionGroupIDs = []int64{}
	}
	for _, g := range yc.EnablesOptionGroupIDs {
		if g <= 0 {
			saiTruong(c, "enables_option_group_ids")
			return
		}
	}
	kq, err := h.svc.ThemLuaChon(c.Request.Context(), nguoi(c), nhom, yc.Name, *yc.SurchargeVnd, yc.EnablesOptionGroupIDs)
	if err != nil {
		writeErr(c, err)
		return
	}
	c.Writer.Header().Set("Content-Type", "application/json")
	c.Writer.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(c.Writer).Encode(kq)
}

func (h handler) anLuaChon(c *gin.Context)   { h.doiAn(c, h.svc.AnLuaChon) }
func (h handler) boAnLuaChon(c *gin.Context) { h.doiAn(c, h.svc.BoAnLuaChon) }

func (h handler) doiAn(c *gin.Context, lam func(ctx context.Context, nguoi, id int64, lyDo string) (PhuThu, error)) {
	id, ok := docID(c, "menu_option_id")
	if !ok {
		return
	}
	var yc struct {
		Reason string `json:"reason"`
	}
	if !docJSON(c, &yc) {
		return
	}
	if !coLyDo(c, yc.Reason) {
		return
	}
	kq, err := lam(c.Request.Context(), nguoi(c), id, yc.Reason)
	traVe(c, err, struct {
		MenuOptionID int64 `json:"menu_option_id"`
	}{kq.MenuOptionID})
}

func (h handler) themThanhPhanMon(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var raw struct {
		MenuComponentID json.RawMessage `json:"menu_component_id"`
		Component       json.RawMessage `json:"component"`
		Quantity        int32           `json:"quantity"`
		Reason          string          `json:"reason"`
	}
	if !docJSON(c, &raw) {
		return
	}
	if (len(raw.MenuComponentID) == 0) == (len(raw.Component) == 0) {
		saiTruong(c, "")
		return
	}
	p := GanThanhPhan{Quantity: raw.Quantity, Reason: raw.Reason}
	if len(raw.MenuComponentID) > 0 {
		if err := json.Unmarshal(raw.MenuComponentID, &p.MenuComponentID); err != nil || p.MenuComponentID == nil {
			saiTruong(c, "menu_component_id")
			return
		}
	} else {
		if err := json.Unmarshal(raw.Component, &p.Component); err != nil || p.Component == nil {
			saiTruong(c, "component")
			return
		}
	}
	if (p.MenuComponentID == nil) == (p.Component == nil) {
		saiTruong(c, "")
		return
	}
	if p.Quantity < 1 {
		saiTruong(c, "quantity")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	if p.MenuComponentID != nil && *p.MenuComponentID < 1 {
		saiTruong(c, "menu_component_id")
		return
	}
	if tp := p.Component; tp != nil {
		tp.Name = strings.TrimSpace(tp.Name)
		field := ""
		switch {
		case tp.Name == "":
			field = "name"
		case tp.BasePriceVnd == nil || *tp.BasePriceVnd < 0:
			field = "base_price_vnd"
		case tp.TakesFilling == nil:
			field = "takes_filling"
		case !tramHopLe(tp.StationCodes):
			field = "station_codes"
		}
		if field != "" {
			saiTruong(c, "component."+field)
			return
		}
	}
	out, err := h.svc.ThemThanhPhanMon(c.Request.Context(), nguoi(c), id, p)
	if err != nil {
		writeErr(c, err)
		return
	}
	apierr.JSON(c.Writer, 201, struct {
		MenuItemID      int64 `json:"menu_item_id"`
		MenuComponentID int64 `json:"menu_component_id"`
		Quantity        int32 `json:"quantity"`
	}{out.MenuItemID, out.MenuComponentID, out.Quantity})
}

func (h handler) banLai(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var yc struct {
		Reason string `json:"reason"`
	}
	if !docJSON(c, &yc) {
		return
	}
	out, err := h.svc.BanLai(c.Request.Context(), nguoi(c), id, yc.Reason)
	traVe(c, err, out)
}

func (h handler) datThanhPhan(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var p struct {
		Components []SoPhan `json:"components"`
		Reason     string   `json:"reason"`
	}
	if !docJSON(c, &p) {
		return
	}
	if len(p.Components) == 0 {
		saiTruong(c, "components")
		return
	}
	da := map[int64]bool{}
	for i, x := range p.Components {
		if x.MenuComponentID < 1 || da[x.MenuComponentID] {
			saiTruong(c, fmt.Sprintf("components[%d].menu_component_id", i))
			return
		}
		if x.Quantity == nil || *x.Quantity < 0 {
			saiTruong(c, fmt.Sprintf("components[%d].quantity", i))
			return
		}
		da[x.MenuComponentID] = true
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, err := h.svc.DatThanhPhan(c.Request.Context(), nguoi(c), id, p.Components, p.Reason)
	if err != nil {
		writeErr(c, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) datNhom(c *gin.Context) {
	id, ok := docID(c, "menu_item_id")
	if !ok {
		return
	}
	var p struct {
		Attach []int64 `json:"attach"`
		Detach []int64 `json:"detach"`
		Reason string  `json:"reason"`
	}
	if !docJSON(c, &p) {
		return
	}
	switch {
	case !maHopLe(p.Attach):
		saiTruong(c, "attach")
		return
	case !maHopLe(p.Detach) || len(p.Attach)+len(p.Detach) == 0 || slices.ContainsFunc(p.Detach, func(g int64) bool { return slices.Contains(p.Attach, g) }):
		saiTruong(c, "detach")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, err := h.svc.DatNhom(c.Request.Context(), nguoi(c), id, p.Attach, p.Detach, p.Reason)
	if err != nil {
		writeErr(c, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}

func (h handler) datTram(c *gin.Context) {
	id, ok := docID(c, "menu_component_id")
	if !ok {
		return
	}
	var p struct {
		Attach []string `json:"attach"`
		Detach []string `json:"detach"`
		Reason string   `json:"reason"`
	}
	if !docJSON(c, &p) {
		return
	}
	switch {
	case len(p.Attach) > 0 && !tramHopLe(p.Attach):
		saiTruong(c, "attach")
		return
	case len(p.Detach) > 0 && !tramHopLe(p.Detach), len(p.Attach)+len(p.Detach) == 0,
		slices.ContainsFunc(p.Detach, func(t string) bool { return slices.Contains(p.Attach, t) }):
		saiTruong(c, "detach")
		return
	}
	if !coLyDo(c, p.Reason) {
		return
	}
	out, err := h.svc.DatTram(c.Request.Context(), nguoi(c), id, p.Attach, p.Detach, p.Reason)
	if err != nil {
		writeErr(c, err)
		return
	}
	apierr.JSON(c.Writer, 200, out)
}
