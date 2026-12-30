// SMN-17 — ba cửa gỡ thứ gắn nhầm (ADR-190 điểm 11): nhóm lựa chọn, hình yêu cầu, quyền. Đơn trước và sau khi gỡ: test ở be/internal/don.
package menu_test

import (
	"fmt"
	"testing"
)

func (k khung) monNhan(t *testing.T, n nenNhan) int64 {
	t.Helper()
	r := k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, map[string]any{"menu_component_id": n.banh, "quantity": 1}, n.nhan, n.luong))
	if r.status != 201 {
		t.Fatalf("tạo món: %v", r)
	}
	return int64(r.body["menu_item_id"].(float64))
}

func TestI010_GoNhomGanNham(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	mon := k.monNhan(t, n)
	rau := k.id(t, `INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id`, n.ten+" rau")
	path := fmt.Sprintf("/menu-items/%d/option-groups", mon)
	dat := func(gan, bo []int64) traVe {
		return k.goi(t, "PUT", path, n.chu, map[string]any{"attach": gan, "detach": bo, "reason": "gắn nhầm"})
	}
	nhom := func(muon ...int64) {
		t.Helper()
		co := k.id(t, `SELECT count(*) FROM shop.menu_item_option_group WHERE menu_item_id=$1 AND retired_at IS NULL AND option_group_id=ANY($2)`, mon, muon)
		tong := k.id(t, `SELECT count(*) FROM shop.menu_item_option_group WHERE menu_item_id=$1 AND retired_at IS NULL`, mon)
		if co != int64(len(muon)) || tong != co {
			t.Fatalf("món mang %d nhóm, %d trong số mong đợi %v", tong, co, muon)
		}
	}
	// A3: món còn phần nhận nhân thì giữ nhóm Nhân; nhóm Lượng nhân mở ra từ Nhân nên cũng không đứng một mình được.
	tuChoi(t, dat(nil, []int64{n.nhan}), 409, "menu_item_needs_option_group", "")
	tuChoi(t, dat(nil, []int64{n.nhan, n.luong}), 409, "menu_item_needs_option_group", "")
	tuChoi(t, dat([]int64{rau}, []int64{n.nhan, n.luong}), 409, "menu_item_needs_option_group", "")
	nhom(n.nhan, n.luong)
	// Gắn, gỡ, bấm lại lần hai, rồi gắn lại.
	for range 2 {
		if r := dat([]int64{rau}, []int64{n.luong}); r.status != 200 || len(r.body["option_group_ids"].([]any)) != 2 {
			t.Fatalf("gắn Rau gỡ Lượng nhân: %v", r)
		}
	}
	nhom(n.nhan, rau)
	if r := dat([]int64{n.luong}, []int64{rau}); r.status != 200 {
		t.Fatalf("gắn lại: %v", r)
	}
	nhom(n.nhan, n.luong)
	if x := k.id(t, `SELECT count(*) FROM shop.menu_item_option_group WHERE menu_item_id=$1`, mon); x != 4 {
		t.Fatalf("muốn bốn dòng (hai đã rút), có %d", x)
	}
	// Nhóm mới có hiệu lực đúng lúc nhóm cũ hết hiệu lực: đơn trúng lúc ấy không phải chọn cả hai.
	if x := k.id(t, `SELECT count(*) FROM shop.menu_item_option_group g WHERE g.menu_item_id=$1 AND g.option_group_id=$2 AND g.retired_at IS NULL
		AND g.created_at = (SELECT max(r.revised_at) FROM shop.record_revision r JOIN shop.menu_item_option_group c ON c.id=r.target_row
			WHERE r.target_table_code='menu_item_option_group' AND c.menu_item_id=$1)`, mon, n.luong); x != 1 {
		t.Fatal("nhóm gắn thay không nối liền mốc gỡ nhóm cũ")
	}
	// Nhóm không có thật, hay nhóm sẽ không bao giờ hiện: báo ở ô attach như hợp đồng.
	tuChoi(t, dat([]int64{9000000000}, nil), 400, "invalid_request", "attach")
	// Bỏ phần nhận nhân rồi thì nhóm Nhân gỡ được.
	gio := k.id(t, `INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,9000,false) RETURNING id`, n.ten+" giò")
	k.tram(t, gio, "quay")
	if r := k.goi(t, "PUT", fmt.Sprintf("/menu-items/%d/components", mon), n.chu, map[string]any{"reason": "đổi suất", "components": []any{
		map[string]any{"menu_component_id": gio, "quantity": 1}, map[string]any{"menu_component_id": n.banh, "quantity": 0}}}); r.status != 200 {
		t.Fatalf("đổi suất: %v", r)
	}
	tuChoi(t, dat(nil, []int64{n.nhan}), 409, "menu_item_needs_option_group", "") // Lượng nhân mồ côi
	if r := dat(nil, []int64{n.nhan, n.luong}); r.status != 200 || len(r.body["option_group_ids"].([]any)) != 0 {
		t.Fatalf("món không còn phần nhận nhân: %v", r)
	}
	// Giờ gắn lại phần nhận nhân mà không có nhóm Nhân thì không được, dù món có mang nhóm khác.
	if r := dat([]int64{rau}, nil); r.status != 200 {
		t.Fatalf("gắn rau: %v", r)
	}
	tuChoi(t, dat([]int64{n.luong}, nil), 400, "invalid_request", "attach") // Lượng nhân đứng một mình thì không bao giờ hiện
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/menu-items/%d/components", mon), n.chu, map[string]any{"reason": "x", "components": []any{
		map[string]any{"menu_component_id": n.banh, "quantity": 1}}}), 400, "invalid_request", "components[0].menu_component_id")
}

func TestI010_BaCuaGoHinhVaQuyen(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	mon := k.monNhan(t, n)
	pTP, pNhom, pTram := fmt.Sprintf("/menu-items/%d/components", mon), fmt.Sprintf("/menu-items/%d/option-groups", mon), fmt.Sprintf("/menu-components/%d/stations", n.banh)
	hop := map[string]string{
		pTP:   fmt.Sprintf(`{"components":[{"menu_component_id":%d,"quantity":2}],"reason":"x"}`, n.banh),
		pNhom: fmt.Sprintf(`{"detach":[%d],"reason":"x"}`, n.luong),
		pTram: `{"detach":["gap_banh"],"reason":"x"}`}
	thuong := k.nguoi(t, "không phải chủ", false)
	for p, b := range hop {
		tuChoi(t, k.goi(t, "PUT", p, 0, b), 401, "unauthenticated", "")
		tuChoi(t, k.goi(t, "PUT", p, thuong, b), 403, "owner_only", "")
	}
	for _, c := range []struct{ path, than, truong string }{
		{pTP, `{"components":[],"reason":"x"}`, "components"},
		{pTP, `{"components":[{"menu_component_id":1,"quantity":-1}],"reason":"x"}`, "components[0].quantity"},
		{pTP, `{"components":[{"menu_component_id":1}],"reason":"x"}`, "components[0].quantity"},
		{pTP, `{"components":[{"menu_component_id":1,"quantity":1},{"menu_component_id":1,"quantity":0}],"reason":"x"}`, "components[1].menu_component_id"},
		{pTP, `{"components":[{"menu_component_id":1,"quantity":1}],"reason":" "}`, "reason"},
		{pNhom, `{"reason":"x"}`, "detach"},
		{pNhom, `{"attach":[1],"detach":[1],"reason":"x"}`, "detach"},
		{pNhom, `{"attach":[0],"reason":"x"}`, "attach"},
		{pNhom, `{"attach":[1],"reason":""}`, "reason"},
		{pTram, `{"attach":["bep"],"reason":"x"}`, "attach"},
		{pTram, `{"attach":["quay"],"detach":["quay"],"reason":"x"}`, "detach"},
		{pTram, `{"detach":["quay"]}`, "reason"},
	} {
		tuChoi(t, k.goi(t, "PUT", c.path, n.chu, c.than), 400, "invalid_request", c.truong)
	}
	tuChoi(t, k.goi(t, "PUT", "/menu-items/9000000000/components", n.chu, hop[pTP]), 404, "menu_item_not_found", "")
	tuChoi(t, k.goi(t, "PUT", "/menu-items/9000000000/option-groups", n.chu, hop[pNhom]), 404, "menu_item_not_found", "")
	tuChoi(t, k.goi(t, "PUT", "/menu-components/9000000000/stations", n.chu, hop[pTram]), 404, "menu_component_not_found", "")
}
