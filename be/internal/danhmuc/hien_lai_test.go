package danhmuc_test

// SMN-13 — hiện lại danh mục đã ẩn: món còn ở đó về lại, món đã chuyển đi thì không (ADR-190 điểm 7; I-032, I-018).

import (
	"fmt"
	"net/http"
	"testing"
)

func (k khung) datAn(t *testing.T, id int64, viec string) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/menu-categories/%d/%s", id, viec), k.chu, map[string]any{"reason": "test: " + viec})
}

func TestI032_HienLaiDanhMucMonVeLai(t *testing.T) {
	k := dung(t)
	ten := "test-bánh · " + t.Name()
	dm, khac := k.them(t, ten), k.them(t, "test-khác · "+t.Name())
	o, di := k.mon(t, "test-ở lại"), k.mon(t, "test-chuyển đi")
	canDat(t, k.xep(t, o, dm, ""), http.StatusOK)
	canDat(t, k.xep(t, di, dm, ""), http.StatusOK)
	tuChoi(t, k.datAn(t, dm, "unhiding"), http.StatusConflict, "menu_category_not_hidden", "")
	canDat(t, k.datAn(t, dm, "hiding"), http.StatusOK)
	canDat(t, k.xep(t, di, khac, "test: dời"), http.StatusOK)

	// Tên đã có nhóm khác dùng thì từ chối, nhóm cũ vẫn ẩn.
	trung := k.them(t, ten)
	tuChoi(t, k.datAn(t, dm, "unhiding"), http.StatusConflict, "menu_category_name_taken", "")
	canDat(t, k.datAn(t, trung, "hiding"), http.StatusOK)

	vet := k.soDong(t)
	r := k.datAn(t, dm, "unhiding")
	canDat(t, r, http.StatusOK)
	if r.body["hidden_at"] != nil || r.body["hidden_by_person_id"] != nil {
		t.Fatalf("hiện lại mà còn mốc ẩn: %v", r.body)
	}
	if k.soDong(t) == vet {
		t.Fatal("hiện lại không để vết")
	}
	vet = k.soDong(t)
	tuChoi(t, k.datAn(t, dm, "unhiding"), http.StatusConflict, "menu_category_not_hidden", "")
	if k.soDong(t) != vet {
		t.Fatal("bấm lần hai mà thêm vết")
	}
	if c := k.doc(t, ""); c.mon[o] != dm || c.mon[di] != khac {
		t.Fatalf("món về sai chỗ: ở lại %d, chuyển đi %d", c.mon[o], c.mon[di])
	}
	tuChoi(t, k.datAn(t, 999999999, "unhiding"), http.StatusNotFound, "menu_category_not_found", "")
	duong := fmt.Sprintf("/menu-categories/%d/unhiding", dm)
	tuChoi(t, k.goi(t, "POST", duong, k.quay, map[string]any{"reason": "x"}), http.StatusForbidden, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", duong, 0, map[string]any{"reason": "x"}), http.StatusUnauthorized, "unauthenticated", "")
	tuChoi(t, k.goi(t, "POST", duong, k.chu, map[string]any{"reason": " "}), http.StatusBadRequest, "invalid_request", "reason")
}
