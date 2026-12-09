// QR-03 (ADR-153 điểm 2, Claude viết TRƯỚC code, 2026-12-09): GET /order-intake/status — đường đọc công khai cho huy hiệu
// *Đang mở* của trang QR. Nó gọi CHÍNH phép xét của cửa tạo lượt gọi (xetNhanDon, kênh qr_table) trong một giao dịch chỉ
// đọc, nên cùng mốc thì cùng kết quả với lần gửi QR. Codex làm cho xanh, KHÔNG sửa kỳ vọng.
//
// Hình trả (200): {"accepting_orders": bool, "reason": null | "order_intake_paused" | "outside_selling_hours" |
// "shop_not_seeing_orders", "read_at": Instant}. Không cần phiên, không ghi gì.
package don_test

import (
	"net/http"
	"testing"
	"time"
)

func (n ngoai) trangThai(t *testing.T) traLoi {
	t.Helper()
	status, out := n.goi(t, "GET", "/order-intake/status", 0, nil)
	return traLoi{status, out}
}

func canTrangThai(t *testing.T, r traLoi, nhan bool, lyDo any) {
	t.Helper()
	if r.status != http.StatusOK {
		t.Fatalf("GET /order-intake/status muốn 200; có %d %v", r.status, r.body)
	}
	if got, ok := r.body["accepting_orders"].(bool); !ok || got != nhan {
		t.Fatalf("accepting_orders muốn %v; có %v", nhan, r.body)
	}
	if v, co := r.body["reason"]; !co || v != lyDo {
		t.Fatalf("reason muốn %v (khoá phải có mặt, null khi đang nhận); có %v", lyDo, r.body)
	}
	if s := r.chu("read_at"); s == "" {
		t.Fatalf("thiếu read_at: %v", r.body)
	}
	if len(r.body) != 3 {
		t.Fatalf("chỉ trả đúng ba khoá accepting_orders, reason, read_at; có %v", r.body)
	}
}

// Bốn ca, mỗi ca đối chiếu với chính lần gửi QR cùng mốc: trạng thái nói nhận ⇔ gửi được; lý do = mã từ chối.
func TestI008_TrangThaiNhanDonCungPhepXetVoiGuiQR(t *testing.T) {
	n := dungNgoai(t)

	// 1. Trong giờ, không tạm dừng, không mù ⇒ đang nhận.
	datDongHo(t, n.luc(7, n.gioMo+time.Hour))
	canTrangThai(t, n.trangThai(t), true, nil)
	canDat(t, n.taoKenh(t, "qr_table"), http.StatusCreated)

	// 2. Ngoài giờ ⇒ outside_selling_hours.
	datDongHo(t, n.luc(8, n.gioDong+time.Hour))
	canTrangThai(t, n.trangThai(t), false, "outside_selling_hours")
	canMa(t, n.taoKenh(t, "qr_table"), http.StatusConflict, "outside_selling_hours", "")

	// 3. Trong giờ nhưng tạm dừng ⇒ order_intake_paused; tạm dừng thắng cả ngoài giờ (shop-facts §6.8).
	bat := n.luc(9, n.gioMo+time.Hour)
	n.tamDung(t, bat, bat.Add(time.Hour))
	datDongHo(t, bat.Add(time.Minute))
	canTrangThai(t, n.trangThai(t), false, "order_intake_paused")
	canMa(t, n.taoKenh(t, "qr_table"), http.StatusConflict, "order_intake_paused", "")
	tre := n.luc(10, n.gioDong+time.Minute)
	n.tamDung(t, tre, tre.Add(time.Hour))
	datDongHo(t, tre.Add(time.Minute))
	canTrangThai(t, n.trangThai(t), false, "order_intake_paused")

	// 4. Trong giờ, quán mù ⇒ shop_not_seeing_orders.
	tu := n.luc(11, n.gioMo+time.Hour)
	n.quanMu(t, tu, tu.Add(time.Hour))
	datDongHo(t, tu.Add(time.Minute))
	canTrangThai(t, n.trangThai(t), false, "shop_not_seeing_orders")
	canMa(t, n.taoKenh(t, "qr_table"), http.StatusConflict, "shop_not_seeing_orders", "")
}

// Đường đọc không ghi gì, kể cả khi đọc nhiều lần, và không cần phiên đăng nhập (đã gọi với người 0 ở trên).
func TestI008_TrangThaiNhanDonKhongGhi(t *testing.T) {
	n := dungNgoai(t)
	datDongHo(t, n.luc(12, n.gioMo+time.Hour))
	truoc := n.demTatCa(t)
	for i := 0; i < 3; i++ {
		canTrangThai(t, n.trangThai(t), true, nil)
	}
	if sau := n.demTatCa(t); sau != truoc {
		t.Fatalf("đọc trạng thái mà ghi: %s → %s", truoc, sau)
	}
}
