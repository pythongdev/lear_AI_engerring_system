package combo_test

// SMN-04 — lập combo kèm mức phụ thu trong một giao dịch, kể cả giữa giờ bán; một mức sai thì không có combo nào (ADR-190 điểm 5,
// I-034, I-032). Mức gợi ý là phụ thu món lẻ nhân số phần nhận nhân, backend tính.

import (
	"net/http"
	"testing"
	"time"
)

func voiMuc(than map[string]any, cac ...muc) map[string]any {
	than["surcharges"] = thanMuc(nil, cac...)["surcharges"]
	return than
}

func TestI034_LapComboKemMucGiuaGioBan(t *testing.T) {
	k := dung(t)
	a, b := k.monCoNhan(t, "test-trứng"), k.monCoNhan(t, "test-cuốn")
	k.datGio(t, k.mo+time.Hour)
	ten := "test-combo kèm mức · " + t.Name()
	r := k.goi(t, "POST", "/menu-combos", k.chu, voiMuc(thanBody(ten, 26000, phan{a.mon, 1}, phan{b.mon, 3}),
		muc{a.mon, a.thit, 1000}, muc{b.mon, b.thit, 1500}, muc{b.mon, b.chay, 0}))
	canDat(t, r, http.StatusCreated)
	if m := mucDoc(t, r.body, a.mon); len(m) != 1 || m[a.thit] != 1000 {
		t.Fatalf("mức món đầu trả về sai: %v", m)
	}
	k.batDauBan(t, r)
	if m := mucDoc(t, k.doc(t, "")[r.so(t, "menu_combo_id")], b.mon); len(m) != 2 || m[b.thit] != 1500 {
		t.Fatalf("mức món sau đọc lại sai: %v", m)
	}
	// Mức đặt lúc lập là nội dung ban đầu, không phải lần sửa; đã bán rồi thì sửa khoá trong giờ bán.
	tuChoi(t, k.datMuc(t, r.so(t, "menu_combo_id"), k.chu, thanMuc("test", muc{a.mon, a.thit, 2000})), 409, "menu_combo_surcharge_in_sales_hours", "")
}

func TestI034_LapComboMucSaiThiKhongCoCombo(t *testing.T) {
	k := dung(t)
	a, ngoai := k.monCoNhan(t, "test-trứng"), k.monCoNhan(t, "test-ngoài combo")
	thuong := k.so(t, "SELECT min(id) FROM shop.person WHERE NOT is_owner")
	dem := func() int64 {
		return k.so(t, `SELECT (SELECT count(*) FROM shop.menu_combo) + (SELECT count(*) FROM shop.menu_combo_item) + (SELECT count(*) FROM shop.menu_combo_item_option_surcharge)`)
	}
	truoc := dem()
	dung := muc{a.mon, a.thit, 1000}
	for _, c := range []struct {
		sai         muc
		status      int
		code, field string
	}{
		{muc{0, a.thit, 1000}, 400, "invalid_request", "surcharges[1].menu_item_id"},
		{muc{a.mon, 0, 1000}, 400, "invalid_request", "surcharges[1].menu_option_id"},
		{muc{a.mon, a.nhieu, -1}, 400, "invalid_request", "surcharges[1].surcharge_vnd"},
		{muc{a.mon, a.nhieu, 0.5}, 400, "invalid_request", "surcharges[1].surcharge_vnd"},
		{muc{a.mon, a.thit, 2000}, 400, "invalid_request", "surcharges[1].menu_option_id"},
		{muc{ngoai.mon, ngoai.thit, 1000}, 404, "menu_combo_item_not_found", "surcharges[1].menu_item_id"},
		{muc{a.mon, 999999999, 1000}, 404, "menu_option_not_found", "surcharges[1].menu_option_id"},
		{muc{a.mon, a.la, 1000}, 422, "option_combination_invalid", "surcharges[1].menu_option_id"},
	} {
		tuChoi(t, k.goi(t, "POST", "/menu-combos", k.chu, voiMuc(thanBody("test-sai · "+t.Name(), 26000, phan{a.mon, 1}), dung, c.sai)), c.status, c.code, c.field)
	}
	than := voiMuc(thanBody("test-sai · "+t.Name(), 26000, phan{a.mon, 1}), dung)
	tuChoi(t, k.goi(t, "POST", "/menu-combos", thuong, than), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "POST", "/menu-combos", 0, than), 401, "unauthenticated", "")
	if dem() != truoc {
		t.Fatal("lời từ chối mà combo, món hay mức vẫn được ghi")
	}
	tuChoi(t, k.goi(t, "GET", "/menu-combos/surcharge-suggestions", thuong, nil), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "GET", "/menu-combos/surcharge-suggestions", 0, nil), 401, "unauthenticated", "")
}

func TestI034_MucGoiYTheoMonLe(t *testing.T) {
	k := dung(t)
	a, b := k.monCoNhan(t, "test-hai phần"), k.monCoNhan(t, "test-không nhân")
	tp := func(ten string, nhan bool) int64 {
		return k.so(t, "INSERT INTO shop.menu_component (name, base_price_vnd, takes_filling) VALUES ($1, 3000, $2) RETURNING id", ten+" · "+t.Name(), nhan)
	}
	gan := func(mon, tp int64, so int) {
		k.so(t, "INSERT INTO shop.menu_item_component (menu_item_id, menu_component_id, quantity) VALUES ($1, $2, $3) RETURNING id", mon, tp, so)
	}
	// Hai phần nhận nhân (một thành phần × 1, một thành phần × 2) là ba phần; giò không tính.
	gan(a.mon, tp("test-bánh", true), 1)
	gan(a.mon, tp("test-trứng", true), 2)
	gan(a.mon, tp("test-giò", false), 5)
	gan(b.mon, tp("test-canh", false), 1)
	k.so(t, `UPDATE shop.menu_option SET surcharge_vnd = CASE id WHEN $1::bigint THEN 1000 ELSE 700 END WHERE id IN ($1, $2) RETURNING id`, a.thit, b.thit)
	k.so(t, `UPDATE shop.menu_option SET hidden_at = now(), hidden_by_person_id = shop.actor_person_id() WHERE id = $1 RETURNING id`, a.nhieu)
	r := k.goi(t, "GET", "/menu-combos/surcharge-suggestions", k.chu, nil)
	canDat(t, r, http.StatusOK)
	m := mucDoc(t, r.body, a.mon)
	if _, co := m[a.nhieu]; co || len(m) != 3 || m[a.thit] != 3000 || m[a.chay] != 0 {
		t.Fatalf("gợi ý món ba phần nhận nhân: %v, muốn thịt 3000, chay 0, không có lựa chọn đã ẩn", m)
	}
	if m := mucDoc(t, r.body, b.mon); m[b.thit] != 0 {
		t.Fatalf("món không có phần nhận nhân phải gợi ý 0: %v", m)
	}
}
