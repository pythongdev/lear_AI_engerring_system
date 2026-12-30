package don_test

// SMN-04 A1 — combo chủ quán vừa lập kèm mức: khách gọi ngay thì trả giá combo cộng mức nhân số suất, ở cả tính thử lẫn đơn thật (I-034).

import (
	"fmt"
	"net/http"
	"testing"
)

func TestI034_ComboMoiLapTinhMucNgay(t *testing.T) {
	c := dungTien(t)
	k := comboThu{mon: c.mon.monID, chon: c.mon.chonIDs}
	r := c.post(t, "/menu-combos", c.chu, map[string]any{"name": "test-combo mới · " + t.Name(), "price_vnd": giaComboThu,
		"items":      []any{map[string]any{"menu_item_id": k.mon, "quantity": 2}},
		"surcharges": []any{map[string]any{"menu_item_id": k.mon, "menu_option_id": k.chon[0], "surcharge_vnd": mucComboThu}}})
	canDat(t, r, http.StatusCreated)
	k.id = r.so(t, "menu_combo_id")
	canMa(t, c.goiQR(t, c.maQR, dauLanGui(t), k.dong(true)), http.StatusConflict, "menu_combo_hidden", "lines[0].menu_combo_id")
	canDat(t, c.post(t, fmt.Sprintf("/menu-combos/%d/unhiding", k.id), c.chu, map[string]any{}), http.StatusOK)
	t.Cleanup(func() {
		c.post(t, fmt.Sprintf("/menu-combos/%d/hiding", k.id), c.chu, map[string]any{"reason": "test xong"})
	})
	status, q := c.goi(t, "POST", "/price-quotes", 0, map[string]any{"lines": []any{k.dong(true)}})
	if status != http.StatusOK || int64(q["total_vnd"].(float64)) != giaComboThu+2*mucComboThu {
		t.Fatalf("tính thử combo vừa lập: %d %v", status, q)
	}
	c.kiemComboTrenDon(t, kiemTraVe(t, c.goiQR(t, c.maQR, dauLanGui(t), k.dong(true)), k), k)
}
