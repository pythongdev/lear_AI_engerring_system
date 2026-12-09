// QR-03 (ADR-153 điểm 2, Claude viết TRƯỚC code, 2026-12-09): GET /order-intake/status — đường đọc công khai cho huy hiệu
// *Đang mở* của trang QR. Nó gọi CHÍNH phép xét của cửa tạo lượt gọi (xetNhanDon, kênh qr_table) trong một giao dịch chỉ
// đọc, nên cùng mốc thì cùng kết quả với lần gửi QR. Codex làm cho xanh, KHÔNG sửa kỳ vọng.
//
// Hình trả (200): {"accepting_orders": bool, "reason": null | "order_intake_paused" | "outside_selling_hours" |
// "shop_not_seeing_orders", "read_at": Instant}. Không cần phiên, không ghi gì.
package don_test

import (
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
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
	if _, ok := r.body["delivery_deferred"].(bool); !ok {
		t.Fatalf("thiếu delivery_deferred (boolean, T-428): %v", r.body)
	}
	if len(r.body) != 4 {
		t.Fatalf("chỉ trả đúng bốn khoá accepting_orders, reason, read_at, delivery_deferred; có %v", r.body)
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

// T-428 (ADR-153 Sửa đổi 2026-12-10, Claude viết TRƯỚC code): delivery_deferred = giờ quán của mốc đọc nằm trong
// [mốc đầu, mốc cuối) của dòng "Giờ nhận ship" ở shop-facts §1 ("Trước 07:00 và sau 09:00"). Độc lập với accepting_orders:
// không chặn, không đổi lời từ chối nào; đơn giao trong khung vẫn được nhận. Codex làm cho xanh, KHÔNG sửa kỳ vọng.

// gioNhanShip đọc hai mốc của dòng "Giờ nhận ship" — không gõ lại con số.
func gioNhanShip(t *testing.T) (dau, cuoi time.Duration) {
	t.Helper()
	goc, err := exec.Command("git", "rev-parse", "--show-toplevel").Output()
	if err != nil {
		t.Fatal(err)
	}
	raw, err := os.ReadFile(filepath.Join(strings.TrimSpace(string(goc)), "master_plan", "shop-facts.md"))
	if err != nil {
		t.Fatal(err)
	}
	m := regexp.MustCompile(`(?m)^\| Giờ nhận ship \| \*\*Trước (\d{2}):(\d{2}) và sau (\d{2}):(\d{2})\*\*`).FindStringSubmatch(string(raw))
	if m == nil {
		t.Fatal("không đọc được dòng Giờ nhận ship ở master_plan/shop-facts.md §1")
	}
	var so [4]int
	for i := range so {
		so[i], _ = strconv.Atoi(m[i+1])
	}
	return time.Duration(so[0])*time.Hour + time.Duration(so[1])*time.Minute, time.Duration(so[2])*time.Hour + time.Duration(so[3])*time.Minute
}

func hoan(t *testing.T, r traLoi) bool {
	t.Helper()
	v, ok := r.body["delivery_deferred"].(bool)
	if !ok {
		t.Fatalf("delivery_deferred phải là boolean: %v", r.body)
	}
	return v
}

// Bốn mốc quanh hai đầu khung: trước đầu một phút ⇒ false; đúng đầu ⇒ true; giữa ⇒ true; đúng cuối ⇒ false.
func TestI008_HoanGiaoTheoGioNhanShip(t *testing.T) {
	n := dungNgoai(t)
	dau, cuoi := gioNhanShip(t)
	for i, ca := range []struct {
		lech time.Duration
		muon bool
	}{{dau - time.Minute, false}, {dau, true}, {dau + (cuoi-dau)/2, true}, {cuoi, false}} {
		datDongHo(t, n.luc(13+i, ca.lech))
		r := n.trangThai(t)
		if r.status != http.StatusOK {
			t.Fatalf("mốc %v: muốn 200; có %d %v", ca.lech, r.status, r.body)
		}
		if got := hoan(t, r); got != ca.muon {
			t.Fatalf("mốc %v: delivery_deferred muốn %v; có %v", ca.lech, ca.muon, r.body)
		}
	}
}

// Độc lập với accepting_orders: tạm dừng trong khung vẫn báo hoãn; không tạm dừng thì đơn giao trong khung vẫn được nhận.
func TestI008_HoanGiaoKhongChanDon(t *testing.T) {
	n := dungNgoai(t)
	dau, cuoi := gioNhanShip(t)
	giua := dau + (cuoi-dau)/2

	datDongHo(t, n.luc(20, giua))
	r := n.trangThai(t)
	canTrangThai(t, r, true, nil)
	if !hoan(t, r) {
		t.Fatalf("giữa khung phải báo hoãn: %v", r.body)
	}
	canDat(t, n.taoKenh(t, "delivery"), http.StatusCreated)

	bat := n.luc(21, giua)
	n.tamDung(t, bat.Add(-time.Minute), bat.Add(time.Hour))
	datDongHo(t, bat)
	r = n.trangThai(t)
	canTrangThai(t, r, false, "order_intake_paused")
	if !hoan(t, r) {
		t.Fatalf("tạm dừng không làm mất cờ hoãn giao: %v", r.body)
	}
}
