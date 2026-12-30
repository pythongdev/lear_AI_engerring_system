package combo_test

// SMN-16 — ADR-190 điểm 10: đọc lại các lần đổi giá từ vết (I-018), chỉ chủ quán.

import (
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"
)

func TestI018_LichSuGia(t *testing.T) {
	k := dung(t)
	id, a, tp := k.comboXemGia(t)
	doc := func(nguoi int64, duoi string) traVe {
		t.Helper()
		return k.goi(t, "GET", "/price-changes?"+duoi, nguoi, nil)
	}
	can := func(loai string, thu int64, muon string) {
		t.Helper()
		r := doc(k.chu, fmt.Sprintf("kind=%s&target_id=%d", loai, thu))
		canDat(t, r, http.StatusOK)
		var co []string
		for _, x := range r.body["changes"].([]any) {
			l := x.(map[string]any)
			if l["person_name"] == "" || l["reason"] == "" {
				t.Fatalf("thiếu người hay lý do: %v", l)
			}
			if luc, e := time.Parse(time.RFC3339Nano, l["changed_at"].(string)); e != nil || time.Since(luc).Abs() > time.Minute {
				t.Fatalf("lúc đổi sai: %v", l)
			}
			co = append(co, fmt.Sprintf("%v>%v", l["from_vnd"], l["to_vnd"]))
		}
		if s := strings.Join(co, " "); s != muon {
			t.Fatalf("%s: có %q, muốn %q", loai, s, muon)
		}
	}
	can("combo", id, "")
	can("component", tp, "")
	can("option", a.thit, "")

	// A2: một lần lưu vừa đổi tên vừa đổi giá thì có mặt; chỉ đổi tên thì không.
	k.sua(t, "UPDATE shop.menu_combo SET name = name || ' a', price_vnd = 27000 WHERE id = $1", id)
	k.sua(t, "UPDATE shop.menu_combo SET name = name || ' b' WHERE id = $1", id)
	k.sua(t, "UPDATE shop.menu_combo SET price_vnd = 28000 WHERE id = $1", id)
	k.sua(t, suaGiaGoc, tp, 9000)
	k.sua(t, suaPhuThu, a.nhieu, 4000) // giá của thứ khác không được lẫn vào
	k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 500, false) RETURNING id", "test-khác · "+t.Name())
	k.sua(t, "UPDATE shop.menu_component SET base_price_vnd = 700 WHERE name = $1", "test-khác · "+t.Name())
	k.sua(t, suaPhuThu, a.thit, 1500)
	k.sua(t, suaPhuThu, a.thit, 0)
	can("combo", id, "27000>28000 26000>27000")
	can("component", tp, "8000>9000")
	can("option", a.thit, "1500>0 0>1500")

	// A1: trang sau nối đúng chỗ, không sót, không lặp.
	r := doc(k.chu, fmt.Sprintf("kind=combo&target_id=%d&limit=1", id))
	canDat(t, r, http.StatusOK)
	r = doc(k.chu, fmt.Sprintf("kind=combo&target_id=%d&limit=1&before_id=%d", id, r.so(t, "next_before_id")))
	canDat(t, r, http.StatusOK)
	if ds := r.body["changes"].([]any); len(ds) != 1 || ds[0].(map[string]any)["to_vnd"] != float64(27000) || r.body["next_before_id"] != nil {
		t.Fatalf("trang cuối: %v", r.body)
	}

	// A3: chỉ chủ quán; hình sai và thứ không có đều nói ra.
	thuong := k.so(t, "SELECT min(id) FROM shop.person WHERE NOT is_owner")
	thatSu := fmt.Sprintf("kind=combo&target_id=%d", id)
	tuChoi(t, doc(thuong, thatSu), http.StatusForbidden, "owner_only", "")
	tuChoi(t, doc(0, thatSu), http.StatusUnauthorized, "unauthenticated", "")
	for duoi, o := range map[string]string{"target_id=1": "kind", "kind=mon&target_id=1": "kind", "kind=combo": "target_id",
		"kind=combo&target_id=0": "target_id", thatSu + "&limit=51": "limit", thatSu + "&before_id=x": "before_id"} {
		tuChoi(t, doc(k.chu, duoi), http.StatusBadRequest, "invalid_request", o)
	}
	for loai, ma := range map[string]string{"combo": "menu_combo_not_found", "component": "menu_component_not_found", "option": "menu_option_not_found"} {
		tuChoi(t, doc(k.chu, "kind="+loai+"&target_id=999999999"), http.StatusNotFound, ma, "")
	}
}
