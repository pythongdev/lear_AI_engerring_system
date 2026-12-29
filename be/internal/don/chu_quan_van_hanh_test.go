package don_test

import (
	"net/http"
	"testing"
	"time"
)

// Chủ quán điều hành đơn chờ và ghi đem ra trên cùng cửa có vết; người ngoài quầy không được nâng quyền.
func TestI012_ChuQuanVanHanhDuyetTuChoiVaGhiDemRa(t *testing.T) {
	c := dungBan(t)
	ngoai := c.nguoi(t, "ngoài quầy", false)
	ban := c.banMoi(t, "chủ quán duyệt")
	ma := c.capMaQR(t, ban)

	q := c.goiQR(t, ma, dauLanGui(t), c.dong(false))
	canDat(t, q, http.StatusCreated)
	canMa(t, c.duyet(t, ngoai, q.so(t, "sales_order_id")), http.StatusForbidden, "not_on_counter_duty", "")
	canDat(t, c.duyet(t, c.chu, q.so(t, "sales_order_id")), http.StatusOK)
	if got := c.docSo(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'sales_order'
		AND target_row = $1 AND after_image ->> 'status' = 'confirmed' AND person_id = $2`, q.so(t, "sales_order_id"), c.chu); got != 1 {
		t.Fatal("chủ quán duyệt phải để vết mang đúng người")
	}

	q2 := c.goiQR(t, ma, dauLanGui(t), c.dong(false))
	canDat(t, q2, http.StatusCreated)
	canMa(t, c.tuChoi(t, ngoai, q2.so(t, "sales_order_id")), http.StatusForbidden, "not_on_counter_duty", "")
	canDat(t, c.tuChoi(t, c.chu, q2.so(t, "sales_order_id")), http.StatusOK)
	if got := c.docSo(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'sales_order'
		AND target_row = $1 AND after_image ->> 'status' = 'cancelled' AND person_id = $2`, q2.so(t, "sales_order_id"), c.chu); got != 1 {
		t.Fatal("chủ quán từ chối phải để vết mang đúng người")
	}

	ban2, _, don, _ := c.phienDangPhucVu(t, "chủ quán đem ra")
	viec := c.viec(t, don, "pending")
	canDat(t, c.bamMe(t, c.quay, viec...), http.StatusCreated)
	muc := c.mucCua(t, viec[0], 1)
	canMa(t, c.raBanSo(t, ngoai, ban2, 0, muc), http.StatusForbidden, "not_on_counter_duty", "")
	canDat(t, c.raBanSo(t, c.chu, ban2, 0, muc), http.StatusOK)
	if got := c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE id = $1 AND status = 'served'", viec[0]); got != 1 {
		t.Fatalf("chủ quán ghi đem ra nhưng việc %d chưa served", viec[0])
	}
	if got := c.docSo(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'station_job'
		AND target_row = $1 AND after_image ->> 'status' = 'served' AND person_id = $2`, viec[0], c.chu); got != 1 {
		t.Fatal("chủ quán ghi đem ra phải để vết mang đúng người")
	}
}

// T-515 (chủ repo 2026-12-21): mẻ do người đứng quầy bấm và do chủ quán bấm — chủ quán không cần nhận ca.
// Người ngoài quầy không phải chủ quán vẫn bị từ chối; lùi mẻ và các cửa khác của lát giữ lớp `quay` (TestI012_CuaSanXuatPhaiDungQuay).
func TestI012_ChuQuanKhongNhanCaBamMe(t *testing.T) {
	c := dungBan(t)
	ngoai := c.nguoi(t, "ngoài quầy bấm mẻ", false)
	_, _, don, _ := c.phienDangPhucVu(t, "chủ quán bấm mẻ")
	viec := c.viec(t, don, "pending")
	if len(viec) < 2 {
		t.Fatalf("cần ít nhất hai việc chờ, có %d", len(viec))
	}
	canMa(t, c.bamMe(t, ngoai, viec[0]), http.StatusForbidden, "not_on_counter_duty", "")
	if got := c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE id = $1 AND status = 'pending'", viec[0]); got != 1 {
		t.Fatalf("lời từ chối mà việc %d đã đổi", viec[0])
	}
	r := c.bamMe(t, c.chu, viec[0])
	canDat(t, r, http.StatusCreated)
	me := r.so(t, "production_batch_id")
	if got := c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE id = $1 AND status = 'made'", viec[0]); got != 1 {
		t.Fatalf("chủ quán bấm mẻ nhưng việc %d chưa sang made", viec[0])
	}
	if got := c.docSo(t, "SELECT count(*) FROM shop.production_batch WHERE id = $1 AND made_by_person_id = $2", me, c.chu); got != 1 {
		t.Fatal("mẻ chủ quán bấm phải mang đúng người là chủ quán")
	}
	canDat(t, c.bamMe(t, c.quay, viec[1]), http.StatusCreated)
}

// T-525 (chủ repo chọn 2026-12-22): chủ quán không nhận ca lùi mẻ, chuyển phần đã làm, ghi và huỷ ghi bánh làm sai;
// vết mang chủ quán. Người ngoài quầy không phải chủ quán vẫn bị từ chối ở cả bốn cửa.
func TestI012_ChuQuanKhongNhanCaLuiChuyenGhiLamSai(t *testing.T) {
	c := dungBan(t)
	ngoai := c.nguoi(t, "ngoài quầy sản xuất", false)
	_, _, donHuy, _ := c.phienDangPhucVu(t, "chủ quán đổi chủ")
	_, _, donNhan, _ := c.phienDangPhucVu(t, "chủ quán nhận phần")
	cu := c.viec(t, donHuy, "pending")
	if len(cu) < 2 {
		t.Fatalf("cần ít nhất hai việc chờ, có %d", len(cu))
	}
	r := c.bamMe(t, c.quay, cu[0], cu[1])
	canDat(t, r, http.StatusCreated)
	me := r.so(t, "production_batch_id")
	canMa(t, c.luiMe(t, ngoai, me), http.StatusForbidden, "not_on_counter_duty", "")
	canDat(t, c.luiMe(t, c.chu, me), http.StatusOK)
	if n := c.docSo(t, "SELECT count(*) FROM shop.production_batch WHERE id = $1 AND rolled_back_by_person_id = $2", me, c.chu); n != 1 {
		t.Fatal("lùi mẻ của chủ quán phải mang đúng người")
	}

	canDat(t, c.bamMe(t, c.quay, cu[0], cu[1]), http.StatusCreated)
	canDat(t, c.huyDon(t, c.quay, donHuy), http.StatusOK)
	canMa(t, c.ghiLamSai(t, ngoai, cu[0], nil), http.StatusForbidden, "not_on_counter_duty", "")
	g := c.ghiLamSai(t, c.chu, cu[0], nil)
	canDat(t, g, http.StatusCreated)
	ghi := g.so(t, "wrong_make_note_id")
	if n := c.docSo(t, "SELECT count(*) FROM shop.wrong_make_note WHERE id = $1 AND person_id = $2", ghi, c.chu); n != 1 {
		t.Fatal("ghi bánh làm sai của chủ quán phải mang đúng người")
	}
	canMa(t, c.huyGhiChu(t, ngoai, ghi), http.StatusForbidden, "not_on_counter_duty", "")
	canDat(t, c.huyGhiChu(t, c.chu, ghi), http.StatusOK)
	if n := c.docSo(t, "SELECT count(*) FROM shop.wrong_make_note WHERE id = $1 AND cancelled_by_person_id = $2", ghi, c.chu); n != 1 {
		t.Fatal("huỷ ghi của chủ quán phải mang đúng người")
	}

	var dich int64
	for _, v := range c.viec(t, donNhan, "pending") {
		if c.khoaCua(t, v) == c.khoaCua(t, cu[1]) {
			dich = v
			break
		}
	}
	if dich == 0 {
		t.Fatal("bàn nhận phải có đơn vị chờ cùng khoá")
	}
	canMa(t, c.chuyen(t, ngoai, [2]int64{cu[1], dich}), http.StatusForbidden, "not_on_counter_duty", "")
	canDat(t, c.chuyen(t, c.chu, [2]int64{cu[1], dich}), http.StatusCreated)
	if n := c.docSo(t, `SELECT count(*) FROM shop.station_job_transfer WHERE from_station_job_id = $1 AND to_station_job_id = $2
		AND person_id = $3`, cu[1], dich, c.chu); n != 1 {
		t.Fatal("lần chuyển của chủ quán phải mang đúng người")
	}
}

// T-525 (chủ repo chọn 2026-12-22): chủ quán không nhận ca tính tiền và thu tiền đóng phiên; hoá đơn mang chủ quán (I-012).
// Người ngoài quầy không phải chủ quán bị từ chối; huỷ đơn và tạo đơn hộ vẫn cần đứng quầy (TestI012_CuaTaiBanPhaiDungQuay).
func TestI012_ChuQuanKhongNhanCaTinhVaThuTien(t *testing.T) {
	c := dungBan(t)
	ngoai := c.nguoi(t, "ngoài quầy thu tiền", false)
	_, phien, don, tong := c.phienDangPhucVu(t, "chủ quán thu tiền")
	c.xong(t, don)
	canMa(t, c.tinhTien(t, ngoai, phien), http.StatusForbidden, "not_on_counter_duty", "")
	tt := c.tinhTien(t, c.chu, phien)
	canDat(t, tt, http.StatusOK)
	if tt.so(t, "due_vnd") != tong {
		t.Fatalf("tính tiền: muốn %d, nhận %v", tong, tt.body)
	}
	canMa(t, c.dongPhien(t, ngoai, phien, tong, 0, 0, ""), http.StatusForbidden, "not_on_counter_duty", "")
	d := c.dongPhien(t, c.chu, phien, tong, 0, 0, "")
	canDat(t, d, http.StatusCreated)
	if n := c.docSo(t, "SELECT count(*) FROM shop.bill WHERE table_session_id = $1 AND person_id = $2 AND cash_vnd = $3", phien, c.chu, tong); n != 1 {
		t.Fatal("hoá đơn chủ quán thu phải mang đúng người và đúng số tiền")
	}
}

// VDB-06 (2026-12-29): chủ quán chưa nhận ca mở trang Vận hành thì máy vẫn nhả được đơn hẹn, đúng một lần; người ngoài quầy vẫn bị từ chối.
func TestI004_ChuQuanKhongNhanCaNhaDonHen(t *testing.T) {
	n := dungNgoai(t)
	can := n.canLucHen(45) // 14/2/2031, không test nào khác dùng
	don := n.datHen(t, can.Add(-time.Hour), can)
	datDongHo(t, can.Add(-20*time.Minute))
	canMa(t, n.nhaHen(t, n.nguoi(t, "ngoài quầy nhả hẹn", false)), http.StatusForbidden, "not_on_counter_duty", "")
	if s := n.trangThaiDon(t, don); s != "confirmed" {
		t.Fatalf("lời từ chối mà đơn đã đổi: %s", s)
	}
	r := n.nhaHen(t, n.chu)
	canDat(t, r, http.StatusOK)
	if got := coMa(nhaRa(t, r), don); got != 1 {
		t.Fatalf("chủ quán nhả đơn %d: %d lần, muốn 1", don, got)
	}
	r = n.nhaHen(t, n.quay)
	canDat(t, r, http.StatusOK)
	if got := coMa(nhaRa(t, r), don); got != 0 {
		t.Fatal("máy quầy gọi sau mà đơn bị nhả lần hai")
	}
	if s := n.trangThaiDon(t, don); s != "in_progress" {
		t.Fatalf("đơn đã nhả: %s, muốn in_progress", s)
	}
}
