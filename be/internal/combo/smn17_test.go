// SMN-17 — gỡ thứ gắn nhầm khỏi món lẻ thì combo có món ấy không vỡ, và chủ quán được nhắc xem lại giá (A4, A8).
package combo_test

import (
	"fmt"
	"net/http"
	"testing"
)

func TestI034_GoNhomKhoiMonTrongCombo(t *testing.T) {
	k := dung(t)
	id, a, tp := k.comboXemGia(t)
	rau := k.so(t, "INSERT INTO shop.option_group (name) VALUES ($1) RETURNING id", "test-Rau · "+t.Name())
	them := k.so(t, "INSERT INTO shop.menu_option (option_group_id, name, surcharge_vnd) VALUES ($1, 'test-Thêm rau', 900) RETURNING id", rau)
	nhom := func(gan, bo []int64) {
		t.Helper()
		canDat(t, k.goi(t, "PUT", fmt.Sprintf("/menu-items/%d/option-groups", a.mon), k.chu, map[string]any{"attach": gan, "detach": bo, "reason": "nhầm"}), http.StatusOK)
	}
	nhom([]int64{rau}, nil)
	canDat(t, k.datMuc(t, id, k.chu, thanMuc("test", muc{a.mon, a.thit, 1000}, muc{a.mon, them, 600})), http.StatusOK)
	combo := func() map[string]any {
		t.Helper()
		c := k.doc(t, "")[id]
		if c == nil {
			t.Fatal("combo biến mất khỏi danh sách")
		}
		return c
	}
	goNhom := func() []any {
		return combo()["items"].([]any)[0].(map[string]any)["detached_option_groups"].([]any)
	}
	gia := func(luaChon ...int64) traVe {
		return k.goi(t, "POST", "/price-quotes", 0, map[string]any{"lines": []any{map[string]any{"menu_combo_id": id, "quantity": 1,
			"portions": []any{map[string]any{"menu_item_id": a.mon, "quantity": 2, "option_ids": luaChon}}}}})
	}
	if len(goNhom()) != 0 || len(mucDoc(t, combo(), a.mon)) != 2 {
		t.Fatalf("trước khi gỡ: %v", combo())
	}
	r := gia(a.thit, a.thuong, them)
	canDat(t, r, http.StatusOK)
	du := r.so(t, "total_vnd")
	k.canLyDo(t, id, "")

	goiY := func() map[int64]float64 {
		t.Helper()
		r := k.goi(t, "GET", "/menu-combos/surcharge-suggestions", k.chu, nil)
		canDat(t, r, http.StatusOK)
		return mucDoc(t, r.body, a.mon)
	}
	goiYCu := goiY()
	if _, co := goiYCu[them]; !co {
		t.Fatalf("gợi ý thiếu nhóm đang gắn: %v", goiYCu)
	}
	nhom(nil, []int64{rau})
	if _, co := goiY()[them]; co {
		t.Fatal("còn gợi ý mức cho nhóm đã gỡ")
	}
	if g := goNhom(); len(g) != 1 || g[0] != "test-Rau · "+t.Name() {
		t.Fatalf("trang Combo phải nói nhóm đã gỡ, nhận %v", g)
	}
	if m := mucDoc(t, combo(), a.mon); len(m) != 1 || m[a.thit] != 1000 {
		t.Fatalf("mức của nhóm đã gỡ vẫn còn trong combo: %v", m)
	}
	k.canLyDo(t, id, "")
	if r = gia(a.thit, a.thuong, them); r.status == http.StatusOK {
		t.Fatalf("chọn thứ đã gỡ mà vẫn tính tiền: %v", r)
	}
	r = gia(a.thit, a.thuong)
	canDat(t, r, http.StatusOK)
	if x := r.so(t, "total_vnd"); x != du-2*600 {
		t.Fatalf("combo còn %d, muốn %d", x, du-2*600)
	}
	// Đặt mức cho lựa chọn đã gỡ thì bị từ chối.
	tuChoi(t, k.datMuc(t, id, k.chu, thanMuc("test", muc{a.mon, them, 700})), http.StatusUnprocessableEntity, "option_combination_invalid", "surcharges[0].menu_option_id")
	nhom([]int64{rau}, nil)
	if len(goNhom()) != 0 || mucDoc(t, combo(), a.mon)[them] != 600 {
		t.Fatalf("gắn lại nhóm thì mức cũ phải tính lại: %v", combo())
	}

	// A8: gỡ thành phần khỏi món lẻ thì combo cần xem lại giá, gắn lại như cũ thì tự ra.
	gio := k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 500, false) RETURNING id", "test-giò · "+t.Name())
	k.so(t, "INSERT INTO shop.menu_component_station(menu_component_id, station_code) VALUES ($1, 'quay') RETURNING id", gio)
	k.so(t, "INSERT INTO shop.menu_component_station(menu_component_id, station_code) VALUES ($1, 'quay') RETURNING id", tp)
	datTP := func(id, so int64) {
		t.Helper()
		canDat(t, k.goi(t, "PUT", fmt.Sprintf("/menu-items/%d/components", a.mon), k.chu, map[string]any{
			"components": []any{map[string]any{"menu_component_id": id, "quantity": so}}, "reason": "nhầm"}), http.StatusOK)
	}
	datTP(gio, 1)
	k.canLyDo(t, id, "component_quantity 0>1")
	datTP(gio, 0)
	k.canLyDo(t, id, "")
	datTP(gio, 1)
	canDat(t, k.giuGia(t, id, k.chu, k.canLyDo(t, id, "component_quantity 0>1")), http.StatusCreated)
	datTP(gio, 0)
	k.canLyDo(t, id, "component_quantity 1>0")
	nhanThem := k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 500, true) RETURNING id", "test-nhận nhân · "+t.Name())
	k.so(t, "INSERT INTO shop.menu_component_station(menu_component_id, station_code) VALUES ($1, 'quay') RETURNING id", nhanThem)
	datTP(nhanThem, 1)
	if m := goiY()[them]; m <= goiYCu[them] {
		t.Fatalf("thêm phần nhận nhân mà gợi ý vẫn %v", m)
	}
	datTP(nhanThem, 0)
	if m := goiY()[them]; m != goiYCu[them] {
		t.Fatalf("gỡ phần nhận nhân thì gợi ý về %v, nhận %v", goiYCu[them], m)
	}
	datTP(gio, 1)
	k.canLyDo(t, id, "")
	// Giá gốc đã đổi thì gỡ rồi gắn lại không làm mất lời nhắc: combo từng có nó ở giá cũ.
	k.sua(t, suaGiaGoc, tp, 9000)
	k.canLyDo(t, id, "component_price 8000>9000")
	datTP(tp, 0)
	datTP(tp, 1)
	k.canLyDo(t, id, "component_price 8000>9000")
	k.sua(t, suaGiaGoc, tp, 8000)
	datTP(tp, 3)
	datTP(tp, 0)
	k.canLyDo(t, id, "component_quantity 1>0")
	datTP(tp, 1)
	k.canLyDo(t, id, "")
}
