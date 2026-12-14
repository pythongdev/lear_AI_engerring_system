// T-448 · ADR-158 điểm 4 (Claude viết trước, 2026-12-11; Codex làm cho xanh, KHÔNG sửa điều kiện kiểm nào).
// Lời quán (shop-facts §6.24 lượt hai · lượt ba): đơn khách bận được tạm gác tới 20 phút trước giờ hẹn, không tính vào
// lượt của người khác cho tới lúc ấy, rồi vào hàng theo giờ đặt. Cách dựng: đơn web (pickup, delivery) có
// customer_needed_at mà giờ ấy − 20 phút còn sau mốc duyệt ⇒ duyệt xong ở confirmed, không nổ việc trạm; cửa nhả đơn
// hẹn của ADR-091 (POST /preorder-releases) nổ nó như đơn hotline; GET /preorder-reminders có nó.
// Cửa mới, lớp quay_hoac_chu_quan:
//
//	POST /orders/{sales_order_id}/needed-at  thân {"customer_needed_at": Instant}
//	→ 200 {sales_order_id, customer_needed_at}; chỉ cho đơn confirmed chưa nổ việc trạm, kênh pickup · delivery ·
//	  phone_preorder; khác ⇒ 409 order_transition_not_allowed; có vết record_revision mang người bấm.
//
// Ngày 30 và 31/1/2031 chỉ file này dùng.
package don_test

import (
	"fmt"
	"net/http"
	"testing"
	"time"
)

// webHen: khách gửi đơn web kênh `kenh` lúc `nhan` với giờ hẹn `can` (nil = không giờ hẹn), quầy duyệt ngay lúc ấy.
func (n ngoai) webHen(t *testing.T, kenh string, nhan time.Time, can *time.Time) int64 {
	t.Helper()
	datDongHo(t, nhan)
	lienHe := lienHeGiao()
	if kenh == "pickup" {
		lienHe = lienHeLay()
	}
	delete(lienHe, "customer_needed_at")
	if can != nil {
		lienHe["customer_needed_at"] = can.Format(time.RFC3339)
	}
	r := n.web(t, dauLanGui(t), lienHe)
	canDat(t, r, http.StatusCreated)
	don := r.so(t, "sales_order_id")
	canDat(t, n.duyet(t, n.quay, don), http.StatusOK)
	return don
}

func TestI004_DonWebHenXaTamGacToiLanNhacDau(t *testing.T) {
	n := dungNgoai(t)
	can := n.canLucHen(30)
	for _, kenh := range []string{"pickup", "delivery"} {
		don := n.webHen(t, kenh, can.Add(-2*time.Hour), &can)

		// Duyệt lúc còn 2 giờ: Đã xác nhận, không việc trạm — nên không phép đếm lượt nào thấy nó.
		if s, v := n.trangThaiDon(t, don), n.soViecCo(t, don); s != "confirmed" || v != "-" {
			t.Fatalf("%s hẹn 2 giờ sau, vừa duyệt: %s, việc %s; muốn confirmed, không việc", kenh, s, v)
		}
		if m := n.nhacCua(t, don); m == nil || nhacDaToi(t, m) != "-" {
			t.Fatalf("%s tạm gác phải có trong danh sách nhắc, chưa nhắc nào tới: %v", kenh, m)
		}

		// 21 phút trước: chưa nổ.
		datDongHo(t, can.Add(-21*time.Minute))
		r := n.nhaHen(t, n.quay)
		canDat(t, r, http.StatusOK)
		if coMa(nhaRa(t, r), don) != 0 || n.trangThaiDon(t, don) != "confirmed" {
			t.Fatalf("%s: 21 phút trước giờ hẹn mà đã nổ: %v", kenh, r.body)
		}

		// 20 phút trước: nổ đúng một lần, đủ việc; khoá xếp là giờ đặt (created_at), không phải giờ nổ.
		datDongHo(t, can.Add(-20*time.Minute))
		r = n.nhaHen(t, n.quay)
		canDat(t, r, http.StatusOK)
		if coMa(nhaRa(t, r), don) != 1 || n.trangThaiDon(t, don) != "in_progress" {
			t.Fatalf("%s: lần nhắc đầu phải nổ đúng một lần: %v, %s", kenh, r.body, n.trangThaiDon(t, don))
		}
		if muon, co := n.soViecMuon(t, don), n.soViecCo(t, don); muon != co {
			t.Fatalf("%s nổ sai:\n muốn %s\n có   %s", kenh, muon, co)
		}
		if v := n.docSo(t, `SELECT count(*) FROM shop.sales_order o
			WHERE o.id = $1 AND (shop.sales_order_queue_key(o.id)).at = o.created_at
			  AND (shop.sales_order_queue_key(o.id)).is_regular`, don); v != 1 {
			t.Fatalf("%s: nổ xong phải đứng theo giờ đặt", kenh)
		}
		viec := n.soViecCo(t, don)
		r = n.nhaHen(t, n.quay)
		canDat(t, r, http.StatusOK)
		if coMa(nhaRa(t, r), don) != 0 || n.soViecCo(t, don) != viec {
			t.Fatalf("%s: nhả lần hai nổ lại: %v", kenh, r.body)
		}
	}
}

// Giờ hẹn đã gần (còn 20 phút hay ít hơn) hoặc không có giờ hẹn: nổ lúc duyệt như hôm nay.
func TestI004_DonWebHenGanHoacKhongHenNoLucDuyet(t *testing.T) {
	n := dungNgoai(t)
	can := n.canLucHen(31)
	for _, truoc := range []time.Duration{20 * time.Minute, 5 * time.Minute} {
		don := n.webHen(t, "pickup", can.Add(-truoc), &can)
		if s := n.trangThaiDon(t, don); s != "in_progress" {
			t.Fatalf("pickup duyệt %s trước giờ hẹn: %s, muốn in_progress", truoc, s)
		}
		if muon, co := n.soViecMuon(t, don), n.soViecCo(t, don); muon != co {
			t.Fatalf("pickup hẹn gần nổ sai:\n muốn %s\n có   %s", muon, co)
		}
	}
	don := n.webHen(t, "delivery", can.Add(-3*time.Hour), nil)
	if s := n.trangThaiDon(t, don); s != "in_progress" {
		t.Fatalf("delivery không giờ hẹn, vừa duyệt: %s, muốn in_progress", s)
	}
}

func TestI004_DoiGioHenDonChuaNo(t *testing.T) {
	n := dungNgoai(t)
	// Nhận 06:10 (giờ mở + 10 phút), hẹn 08:00, dời sang 09:00 — cả ba trong giờ bán.
	can := n.luc(31, n.gioMo+2*time.Hour)
	don := n.webHen(t, "pickup", n.luc(31, n.gioMo+10*time.Minute), &can)
	duong := fmt.Sprintf("/orders/%d/needed-at", don)

	// Khách gọi báo bận: quầy dời giờ hẹn thêm một giờ.
	moi := can.Add(time.Hour)
	r := n.post(t, duong, n.quay, map[string]any{"customer_needed_at": moi.Format(time.RFC3339)})
	canDat(t, r, http.StatusOK)
	if r.so(t, "sales_order_id") != don || !n.gioCanCua(t, don).Equal(moi) {
		t.Fatalf("đổi giờ hẹn: %v; giờ trong database %v, muốn %v", r.body, n.gioCanCua(t, don), moi)
	}
	if v := n.docSo(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'sales_order' AND target_row = $1
		AND before_image ->> 'customer_needed_at' IS DISTINCT FROM after_image ->> 'customer_needed_at' AND person_id = $2`,
		don, n.quay); v != 1 {
		t.Fatalf("đổi giờ hẹn phải để đúng một vết mang người quầy; có %d", v)
	}

	// Mốc cũ − 20 phút: không nổ; mốc mới − 20 phút: nổ.
	datDongHo(t, can.Add(-20*time.Minute))
	r = n.nhaHen(t, n.quay)
	if coMa(nhaRa(t, r), don) != 0 {
		t.Fatalf("đã dời giờ hẹn mà vẫn nổ theo giờ cũ: %v", r.body)
	}
	// Chủ quán (không đứng quầy) cũng đổi được khi đơn chưa nổ.
	canDat(t, n.post(t, duong, n.chu, map[string]any{"customer_needed_at": moi.Format(time.RFC3339)}), http.StatusOK)
	datDongHo(t, moi.Add(-20*time.Minute))
	r = n.nhaHen(t, n.quay)
	if coMa(nhaRa(t, r), don) != 1 {
		t.Fatalf("tới mốc mới − 20 phút phải nổ: %v", r.body)
	}

	// Đã nổ ⇒ không đổi được giờ hẹn nữa.
	canMa(t, n.post(t, duong, n.quay, map[string]any{"customer_needed_at": moi.Add(time.Hour).Format(time.RFC3339)}),
		http.StatusConflict, "order_transition_not_allowed", "")

	// Người ngoài quầy ⇒ 403; thân sai ⇒ 400; đơn không có ⇒ 404; đơn tại bàn ⇒ 409.
	ngoaiQuay := n.nguoi(t, "ngoài quầy t448", false)
	canMa(t, n.post(t, duong, ngoaiQuay, map[string]any{"customer_needed_at": moi.Format(time.RFC3339)}),
		http.StatusForbidden, "not_on_counter_duty", "")
	canMa(t, n.post(t, duong, n.quay, map[string]any{"customer_needed_at": "mai"}),
		http.StatusBadRequest, "invalid_request", "customer_needed_at")
	canMa(t, n.post(t, "/orders/999999999/needed-at", n.quay, map[string]any{"customer_needed_at": moi.Format(time.RFC3339)}),
		http.StatusNotFound, "sales_order_not_found", "")
	tai := n.taoKenh(t, "staff_pos")
	canDat(t, tai, http.StatusCreated)
	canMa(t, n.post(t, fmt.Sprintf("/orders/%d/needed-at", tai.so(t, "sales_order_id")), n.quay,
		map[string]any{"customer_needed_at": moi.Format(time.RFC3339)}), http.StatusConflict, "order_transition_not_allowed", "")
}
