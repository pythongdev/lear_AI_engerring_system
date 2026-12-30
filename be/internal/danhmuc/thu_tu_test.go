// Test cửa xếp thứ tự menu (SMN-12, ADR-190 điểm 6; I-032 · I-018).
package danhmuc_test

import (
	"fmt"
	"net/http"
	"slices"
	"sync"
	"testing"
)

type nhomGui struct {
	ID  int64   `json:"menu_category_id"`
	Mon []int64 `json:"menu_item_ids"`
}

// thuTu đọc cả menu đúng thứ tự đang bày, để gửi lại được nguyên trạng.
func (k khung) thuTu(t *testing.T, q string) []nhomGui {
	t.Helper()
	r := k.goi(t, "GET", "/menu-categories"+q, k.chu, nil)
	canDat(t, r, http.StatusOK)
	return docThuTu(r)
}
func docThuTu(r traVe) (out []nhomGui) {
	for _, x := range r.body["categories"].([]any) {
		c := x.(map[string]any)
		n := nhomGui{ID: int64(c["menu_category_id"].(float64)), Mon: []int64{}}
		for _, m := range c["items"].([]any) {
			n.Mon = append(n.Mon, int64(m.(map[string]any)["menu_item_id"].(float64)))
		}
		out = append(out, n)
	}
	return
}
func (k khung) luu(t *testing.T, ds []nhomGui) traVe {
	t.Helper()
	return k.goi(t, "PUT", "/menu-order", k.chu, map[string]any{"categories": ds})
}
func giong(a, b []nhomGui) bool {
	return slices.EqualFunc(a, b, func(x, y nhomGui) bool { return x.ID == y.ID && slices.Equal(x.Mon, y.Mon) })
}
func viTri(ds []nhomGui, id int64) int {
	return slices.IndexFunc(ds, func(n nhomGui) bool { return n.ID == id })
}

func TestI032_XepThuTuCaMenuMotLan(t *testing.T) {
	k := dung(t)
	a, b := k.them(t, "test-a · "+t.Name()), k.them(t, "test-b · "+t.Name())
	var mon []int64
	for i := range 3 {
		m := k.mon(t, fmt.Sprintf("test-món %d", 9-i)) // tên ngược thứ tự tạo: không được xếp theo tên
		mon = append(mon, m)
		canDat(t, k.xep(t, m, a, ""), http.StatusOK)
	}
	ds := k.thuTu(t, "")
	n := len(ds)
	if ds[n-2].ID != a || ds[n-1].ID != b || !slices.Equal(ds[n-2].Mon, mon) {
		t.Fatalf("danh mục và món mới phải đứng cuối theo lúc thêm: %v", ds)
	}

	// Đưa nhóm b lên đầu, món cuối lên đầu nhóm a.
	muon := append([]nhomGui{ds[n-1]}, ds[:n-1]...)
	muon[n-1].Mon = []int64{mon[2], mon[0], mon[1]}
	vet := k.so(t, "SELECT count(*) FROM shop.record_revision")
	r := k.luu(t, muon)
	canDat(t, r, http.StatusOK)
	if !giong(docThuTu(r), muon) || !giong(k.thuTu(t, ""), muon) {
		t.Fatalf("đọc lại không đúng thứ tự vừa lưu: %v", r.body)
	}
	moi := k.so(t, "SELECT count(*) FROM shop.record_revision") - vet
	dung := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE person_id = $1 AND reason = 'Xếp lại thứ tự menu'
		AND before_image->'display_order' IS DISTINCT FROM after_image->'display_order'`, k.chu)
	if moi == 0 || moi != dung {
		t.Fatalf("mọi dòng đổi chỗ phải để vết đúng người và lý do: %d vết mới, %d đúng", moi, dung)
	}
	// Lưu lại y nguyên thì không sinh vết.
	canDat(t, k.luu(t, muon), http.StatusOK)
	if x := k.so(t, "SELECT count(*) FROM shop.record_revision") - vet; x != moi {
		t.Fatalf("lưu y nguyên mà thêm %d vết", x-moi)
	}
}

func TestI032_ThuTuCuBiTuChoiKhongGhiNuaChung(t *testing.T) {
	k := dung(t)
	a, b := k.them(t, "test-a · "+t.Name()), k.them(t, "test-b · "+t.Name())
	m1, m2, le := k.mon(t, "test-một"), k.mon(t, "test-hai"), k.mon(t, "test-chưa xếp")
	canDat(t, k.xep(t, m1, a, ""), http.StatusOK)
	canDat(t, k.xep(t, m2, a, ""), http.StatusOK)
	dau := k.thuTu(t, "")
	n := len(dau)
	dat := func(x, y []int64) []nhomGui {
		ds := slices.Clone(dau)
		// Đảo hai nhóm để thấy được nếu cửa lỡ ghi phần danh mục trước khi từ chối.
		ds[n-2], ds[n-1] = nhomGui{b, y}, nhomGui{a, x}
		return ds
	}
	for ten, ds := range map[string][]nhomGui{
		"thiếu món":              dat([]int64{m1}, []int64{}),
		"thừa món chưa xếp":      dat([]int64{m1, m2, le}, []int64{}),
		"món không có thật":      dat([]int64{m1, 999999999}, []int64{}),
		"món sang nhóm khác":     dat([]int64{m1}, []int64{m2}),
		"thiếu danh mục":         dau[:n-1],
		"danh mục không có thật": append(slices.Clone(dau[:n-1]), nhomGui{999999999, []int64{}}),
		"thêm danh mục lạ và đủ": append(slices.Clone(dau), nhomGui{999999999, []int64{}}),
	} {
		t.Run(ten, func(t *testing.T) {
			tuChoi(t, k.luu(t, ds), http.StatusConflict, "menu_order_stale", "")
			if !giong(k.thuTu(t, ""), dau) {
				t.Fatal("bị từ chối mà thứ tự vẫn đổi")
			}
		})
	}
	// Có người vừa thêm món sau khi trang đọc.
	canDat(t, k.xep(t, le, b, ""), http.StatusOK)
	tuChoi(t, k.luu(t, dau), http.StatusConflict, "menu_order_stale", "")
}

func TestI032_ChoCuCuaNhomAnVaMonChuyenNhom(t *testing.T) {
	k := dung(t)
	a, b, c := k.them(t, "test-a · "+t.Name()), k.them(t, "test-b · "+t.Name()), k.them(t, "test-c · "+t.Name())
	m1, m2 := k.mon(t, "test-một"), k.mon(t, "test-hai")
	canDat(t, k.xep(t, m1, a, ""), http.StatusOK)
	canDat(t, k.xep(t, m2, c, ""), http.StatusOK)
	// m1 xếp trước m2, nhưng chuyển sang c thì đứng cuối c.
	canDat(t, k.xep(t, m1, c, "test: dời"), http.StatusOK)
	ds := k.thuTu(t, "")
	if got := ds[viTri(ds, c)].Mon; !slices.Equal(got, []int64{m2, m1}) {
		t.Fatalf("món chuyển nhóm phải đứng cuối nhóm mới: %v", got)
	}

	canDat(t, k.goi(t, "POST", fmt.Sprintf("/menu-categories/%d/hiding", b), k.chu, map[string]any{"reason": "test: tạm nghỉ"}), http.StatusOK)
	ds = k.thuTu(t, "")
	i, j := viTri(ds, a), viTri(ds, c)
	ds[i], ds[j] = ds[j], ds[i]
	canDat(t, k.luu(t, ds), http.StatusOK)
	k.so(t, "UPDATE shop.menu_category SET hidden_at = NULL, hidden_by_person_id = NULL WHERE id = $1 RETURNING id", b)
	ds = k.thuTu(t, "")
	if !(viTri(ds, c) < viTri(ds, b) && viTri(ds, b) < viTri(ds, a)) {
		t.Fatalf("nhóm hiện lại phải còn chỗ cũ giữa hai nhóm: %v", ds)
	}
}

func TestI032_HaiNguoiCungLuuNguoiSauThangTron(t *testing.T) {
	k := dung(t)
	a := k.them(t, "test-a · "+t.Name())
	for i := range 4 {
		canDat(t, k.xep(t, k.mon(t, fmt.Sprintf("test-món %d", i)), a, ""), http.StatusOK)
	}
	x := k.thuTu(t, "")
	y := slices.Clone(x)
	slices.Reverse(y)
	for i := range y {
		y[i].Mon = slices.Clone(y[i].Mon)
		slices.Reverse(y[i].Mon)
	}
	// Mỗi lần lưu trả danh sách đọc trong chính giao dịch ấy, nên phải đúng bằng bản đã gửi; không khoá thì hai bản trộn vào nhau.
	for range 12 {
		var wg sync.WaitGroup
		kq := make([]traVe, 8)
		for i := range kq {
			wg.Go(func() { kq[i] = k.luu(t, [][]nhomGui{x, y}[i%2]) })
		}
		wg.Wait()
		for i, r := range kq {
			canDat(t, r, http.StatusOK)
			if !giong(docThuTu(r), [][]nhomGui{x, y}[i%2]) {
				t.Fatalf("lần lưu %d trả thứ tự khác bản gửi: %v", i, r.body)
			}
		}
		if ds := k.thuTu(t, ""); !giong(ds, x) && !giong(ds, y) {
			t.Fatalf("hai lần lưu trộn vào nhau: %v", ds)
		}
	}
}
