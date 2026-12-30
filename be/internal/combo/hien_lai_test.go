package combo_test

// SMN-13 — hiện lại combo đã ẩn là xoá mốc ẩn trên chính dòng cũ (ADR-190 điểm 7; I-032, I-018).

import (
	"fmt"
	"net/http"
	"testing"
	"time"
)

func (k khung) datAn(t *testing.T, id int64, viec string) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/menu-combos/%d/%s", id, viec), k.chu, map[string]any{"reason": "test: " + viec})
}

func TestI032_HienLaiComboGiuNguyenMoiThu(t *testing.T) {
	k := dung(t)
	a := k.monCoNhan(t, "test-trứng")
	k.datGio(t, k.mo+time.Hour) // giữa giờ bán vẫn hiện lại được, như lập combo mới
	r := k.goi(t, "POST", "/menu-combos", k.chu, voiMuc(thanBody("test-combo · "+t.Name(), 26000, phan{a.mon, 2}), muc{a.mon, a.thit, 1000}))
	canDat(t, r, http.StatusCreated)
	id := k.batDauBan(t, r)
	truoc := k.doc(t, "")[id]
	tuChoi(t, k.datAn(t, id, "unhiding"), http.StatusConflict, "menu_combo_not_hidden", "")
	canDat(t, k.datAn(t, id, "hiding"), http.StatusOK)
	vet := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'menu_combo' AND target_row = $1", id)
	canDat(t, k.datAn(t, id, "unhiding"), http.StatusOK)
	tuChoi(t, k.datAn(t, id, "unhiding"), http.StatusConflict, "menu_combo_not_hidden", "")
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'menu_combo' AND target_row = $1", id) - vet; n != 1 {
		t.Fatalf("hiện lại rồi bấm lần nữa phải để đúng một vết, có %d", n)
	}
	// Cùng mã, món, giá, phụ thu, ảnh, và lúc đặt giá: ẩn rồi hiện lại không phải là đặt giá.
	if sau := k.doc(t, "")[id]; fmt.Sprint(sau) != fmt.Sprint(truoc) {
		t.Fatalf("hiện lại làm đổi combo:\n%v\n%v", truoc, sau)
	}
	tuChoi(t, k.datAn(t, 999999999, "unhiding"), http.StatusNotFound, "menu_combo_not_found", "")
	thuong := k.so(t, "SELECT min(id) FROM shop.person WHERE NOT is_owner")
	duong := fmt.Sprintf("/menu-combos/%d/unhiding", id)
	tuChoi(t, k.goi(t, "POST", duong, thuong, map[string]any{"reason": "x"}), http.StatusForbidden, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", duong, 0, map[string]any{"reason": "x"}), http.StatusUnauthorized, "unauthenticated", "")
	canDat(t, k.datAn(t, id, "hiding"), http.StatusOK)
	tuChoi(t, k.goi(t, "POST", duong, k.chu, map[string]any{"reason": " "}), http.StatusBadRequest, "invalid_request", "reason")
}

func TestI032_ComboDangHienKhongTrungTen(t *testing.T) {
	k := dung(t)
	mon := k.mon(t, "test-món")
	ten := "test-combo · " + t.Name()
	cu := k.lap(t, ten, 20000, phan{mon, 1})
	tuChoi(t, k.goi(t, "POST", "/menu-combos", k.chu, thanBody(ten, 21000, phan{mon, 1})), http.StatusConflict, "menu_combo_name_taken", "")
	canDat(t, k.datAn(t, cu, "hiding"), http.StatusOK)
	moi := k.lap(t, ten, 21000, phan{mon, 1}) // combo ẩn nhường tên
	tuChoi(t, k.datAn(t, cu, "unhiding"), http.StatusConflict, "menu_combo_name_taken", "")
	khac := k.lap(t, ten+" khác", 22000, phan{mon, 1})
	k.datGio(t, k.mo-time.Hour)
	than := thanBody(ten, 22000, phan{mon, 1})
	than["reason"] = "test"
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/menu-combos/%d", khac), k.chu, than), http.StatusConflict, "menu_combo_name_taken", "")
	canDat(t, k.datAn(t, moi, "hiding"), http.StatusOK)
	canDat(t, k.datAn(t, cu, "unhiding"), http.StatusOK)
}

func TestI032_LucDatGiaCombo(t *testing.T) {
	k := dung(t)
	mon := k.mon(t, "test-món")
	id := k.lap(t, "test-combo · "+t.Name(), 20000, phan{mon, 1})
	if c := k.doc(t, "")[id]; c["price_set_at"] != c["created_at"] {
		t.Fatalf("chưa đổi giá thì lúc đặt giá là lúc lập: %v", c)
	}
	k.datGio(t, k.mo-time.Hour)
	canDat(t, k.doiGia(t, id, k.chu, map[string]any{"price_vnd": 21000, "reason": "test"}), http.StatusOK)
	c := k.doc(t, "")[id]
	dat := c["price_set_at"]
	if dat == c["created_at"] {
		t.Fatalf("đổi giá xong mà lúc đặt giá không đổi: %v", c)
	}
	canDat(t, k.datAn(t, id, "hiding"), http.StatusOK)
	canDat(t, k.datAn(t, id, "unhiding"), http.StatusOK)
	if x := k.doc(t, "")[id]["price_set_at"]; x != dat {
		t.Fatalf("ẩn rồi hiện lại không phải là đặt giá: %v → %v", dat, x)
	}
}
