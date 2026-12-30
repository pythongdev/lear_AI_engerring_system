package menu_test

// SMN-02 — lựa chọn mới chỉ mở được nhóm vốn đã có điều kiện (ADR-190 điểm 3). Nhóm luôn hiện mà nhận thêm điều kiện thì
// mọi món mất phần chọn ấy, và không cửa nào gỡ được.

import (
	"fmt"
	"slices"
	"sync"
	"testing"

	"banhcuon/be/internal/apierr"
)

func TestI010_LuaChonMoiKhongKhoaNhomLuonHien(t *testing.T) {
	k := dung(t)
	chu := k.nguoi(t, "chủ", true)
	m := k.menuGia(t)
	luong := k.id(t, `INSERT INTO shop.option_group (name) VALUES ($1) RETURNING id`, "test-lượng · "+t.Name())
	nhieu := k.id(t, `INSERT INTO shop.menu_option (option_group_id, name, surcharge_vnd) VALUES ($1, 'nhiều', 1000) RETURNING id`, luong)
	k.id(t, `INSERT INTO shop.menu_item_option_group (menu_item_id, option_group_id) VALUES ($1, $2) RETURNING id`, m.mon, luong)
	k.id(t, `INSERT INTO shop.option_group_prerequisite (option_group_id, menu_option_id) VALUES ($1, $2) RETURNING id`, luong, m.thit)
	truoc, _ := tinhThu(t, k, m.mon, m.thit, nhieu)
	dem := func() int64 {
		return k.id(t, `SELECT (SELECT count(*) FROM shop.menu_option) + (SELECT count(*) FROM shop.option_group_prerequisite)`)
	}
	n := dem()

	// Đúng ca của lỗi: thêm "rất nhiều" vào Lượng nhân mà tích nhầm Nhân. Kèm nhóm hợp lệ hay hai người cùng bấm cũng không lọt.
	vaoLuong, vaoNhan := fmt.Sprintf("/option-groups/%d/options", luong), fmt.Sprintf("/option-groups/%d/options", m.nhom)
	than := func(ten string, mo ...int64) map[string]any {
		return map[string]any{"name": ten, "surcharge_vnd": 2000, "enables_option_group_ids": mo}
	}
	rau := k.id(t, `INSERT INTO shop.option_group (name) VALUES ($1) RETURNING id`, "test-rau · "+t.Name())
	tuChoi(t, k.goi(t, "POST", vaoLuong, chu, than("rất nhiều", m.nhom)), 400, "invalid_request", "enables_option_group_ids")
	tuChoi(t, k.goi(t, "POST", vaoNhan, chu, than("tôm", luong, rau)), 400, "invalid_request", "enables_option_group_ids")
	var wg sync.WaitGroup
	ma := make([]int, 4)
	for i := range ma {
		wg.Go(func() {
			ma[i] = k.goi(t, "POST", vaoLuong, chu, than(fmt.Sprintf("rất nhiều %d", i), m.nhom)).status
		})
	}
	wg.Wait()
	if slices.ContainsFunc(ma, func(x int) bool { return x != 400 }) {
		t.Fatalf("bốn người cùng thêm: %v, muốn đều 400", ma)
	}
	if dem() != n {
		t.Fatal("bị từ chối mà vẫn ghi lựa chọn hay điều kiện")
	}
	if gia, e := tinhThu(t, k, m.mon, m.thit, nhieu); e != "" || gia != truoc || !coTrenMenu(t, k, m.mon, m.thit) {
		t.Fatalf("khách phải vẫn chọn được nhân: giá %d (trước %d) %s", gia, truoc, e)
	}

	// Nhân mới mở Lượng nhân vẫn được; hai người thêm chéo nhau không khoá chết nhau.
	r := k.goi(t, "POST", vaoNhan, chu, than("tôm", luong))
	if r.status != 201 {
		t.Fatalf("thêm tôm: %v", r)
	}
	tom := int64(r.body["menu_option_id"].(float64))
	// 3 phần nhận nhân × (2.000 tôm + 1.000 nhiều) + giá gốc 18.000.
	if gia, e := tinhThu(t, k, m.mon, tom, nhieu); e != "" || gia != 27000 {
		t.Fatalf("tôm + nhiều: muốn 27000, nhận %d %s", gia, e)
	}
	if _, e := tinhThu(t, k, m.mon, tom); e != apierr.CodeOptionCombinationInvalid {
		t.Fatalf("tôm phải đòi chọn lượng, nhận %s", e)
	}
	for i := range 5 {
		cap := make([]int, 2)
		wg.Go(func() { cap[0] = k.goi(t, "POST", vaoNhan, chu, than(fmt.Sprintf("chéo %d", i), luong)).status })
		wg.Go(func() { cap[1] = k.goi(t, "POST", vaoLuong, chu, than(fmt.Sprintf("chéo %d", i), m.nhom)).status })
		wg.Wait()
		if cap[0] != 201 || cap[1] != 400 {
			t.Fatalf("thêm chéo lượt %d: %v, muốn [201 400]", i, cap)
		}
	}
}
