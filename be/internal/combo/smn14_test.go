package combo_test

// SMN-14 — ADR-190 điểm 8: combo mới chờ soát rồi mới bán (I-032, I-018).

import (
	"fmt"
	"net/http"
	"testing"
	"time"
)

func TestI032_ComboMoiChuaBanRoiMoiBan(t *testing.T) {
	k := dung(t)
	a := k.monCoNhan(t, "test-trứng")
	k.datGio(t, k.mo+time.Hour) // giữa giờ bán: lập, soạn, bắt đầu bán đều được
	ten := "test-combo · " + t.Name()
	r := k.goi(t, "POST", "/menu-combos", k.chu, voiMuc(thanBody(ten, 26000, phan{a.mon, 2}), muc{a.mon, a.thit, 1000}))
	canDat(t, r, http.StatusCreated)
	id := r.so(t, "menu_combo_id")
	duong := fmt.Sprintf("/menu-combos/%d", id)
	if _, thay := k.doc(t, "")[id]; thay || r.body["first_sold_at"] != nil {
		t.Fatalf("combo mới đã hiện: %v", r.body)
	}
	than := thanBody(ten+" sửa", 27000, phan{a.mon, 3})
	than["reason"] = "soạn"
	canDat(t, k.goi(t, "PUT", duong, k.chu, than), http.StatusOK)
	canDat(t, k.datMuc(t, id, k.chu, thanMuc("soạn", muc{a.mon, a.thit, 1500})), http.StatusOK)
	tuChoi(t, k.datAn(t, id, "hiding"), http.StatusConflict, "menu_combo_hidden", "")

	vet := func() int64 {
		return k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code='menu_combo' AND target_row=$1 AND reason='Bắt đầu bán'", id)
	}
	if ra := k.goi(t, "POST", duong+"/unhiding", k.chu, map[string]any{}); ra.status != 200 || ra.body["first_sold_at"] == nil || ra.body["hidden_at"] != nil {
		t.Fatalf("bắt đầu bán: %v", ra)
	}
	tuChoi(t, k.goi(t, "POST", duong+"/unhiding", k.chu, map[string]any{}), http.StatusConflict, "menu_combo_not_hidden", "")
	if vet() != 1 {
		t.Fatalf("bấm hai lần phải một vết, có %d", vet())
	}
	// Từ đây là combo đã bán: giữa giờ khoá giá, ẩn rồi thì hiện lại phải có lý do và không sửa được lúc đang ẩn.
	tuChoi(t, k.goi(t, "PUT", duong, k.chu, than), http.StatusConflict, "menu_combo_update_in_sales_hours", "")
	canDat(t, k.datAn(t, id, "hiding"), http.StatusOK)
	tuChoi(t, k.goi(t, "POST", duong+"/unhiding", k.chu, map[string]any{}), http.StatusBadRequest, "invalid_request", "reason")
	tuChoi(t, k.goi(t, "PUT", duong, k.chu, than), http.StatusConflict, "menu_combo_hidden", "")
}

// Hai combo soạn cùng tên thì cái bán sau bị khoá tên của database chặn; món chưa bán thì chưa vào combo được (A5).
func TestI032_ComboChuaBanTenVaMon(t *testing.T) {
	k := dung(t)
	mon := k.mon(t, "test-món")
	ten := "test-combo · " + t.Name()
	lap := func() string {
		r := k.goi(t, "POST", "/menu-combos", k.chu, thanBody(ten, 20000, phan{mon, 1}))
		canDat(t, r, http.StatusCreated)
		return fmt.Sprintf("/menu-combos/%d/unhiding", r.so(t, "menu_combo_id"))
	}
	mot, hai := lap(), lap()
	canDat(t, k.goi(t, "POST", mot, k.chu, map[string]any{}), http.StatusOK)
	tuChoi(t, k.goi(t, "POST", hai, k.chu, map[string]any{}), http.StatusConflict, "menu_combo_name_taken", "")
	chuaBan := k.so(t, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", "test-chưa bán · "+t.Name())
	tuChoi(t, k.goi(t, "POST", "/menu-combos", k.chu, thanBody(ten+" khác", 20000, phan{chuaBan, 1})), http.StatusConflict, "menu_item_discontinued", "items[0].menu_item_id")
}
