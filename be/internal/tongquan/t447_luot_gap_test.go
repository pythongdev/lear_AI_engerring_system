package tongquan

import (
	"testing"
)

// T-447 · ADR-158 điểm 3 (Claude viết trước, 2026-12-11; Codex làm cho xanh, KHÔNG sửa kỳ vọng): LuotTruoc (bàn QR) và
// LuotTruocDon (đơn web) đếm theo khoá xếp hàng chung sales_order_queue_key của T-446 thay cho created_at — đơn gấp
// đứng đầu và được đếm vào lượt của người khác (shop-facts §6.24 lượt hai). Cùng fixture với
// TestI004_TheoDoiLuotTruocChiDemDonDaDuyetConViec: khách A tới now(), B tới -5s (hai đơn còn chờ), đơn đến lấy P1
// (0900000001) -10s. Từ VDB-07 đơn thường xếp theo giờ khách tới (ADR-188 điểm 3), nên A thấy cả hai đơn của B.
func TestI004_LuotTruocDemDonGapTheoKhoaChung(t *testing.T) {
	c := theoDoiDung(t)
	luotBan := func(code string) int64 {
		t.Helper()
		s := c.doc(t, code).Session
		if s == nil || s.OrdersAhead == nil {
			t.Fatalf("%s: phải có orders_ahead; có %+v", code, s)
		}
		return *s.OrdersAhead
	}
	var p1 int64
	if err := c.tx.QueryRow(c.ctx, `SELECT id FROM sales_order WHERE customer_phone='0900000001'`).Scan(&p1); err != nil {
		t.Fatal(err)
	}
	luotP1 := func() int64 {
		t.Helper()
		n, err := luotTruocDon(c.ctx, c.tx, c.ngay, p1)
		if err != nil || n == nil {
			t.Fatalf("P1: phải có orders_ahead; có %v %v", n, err)
		}
		return *n
	}
	kiem := func(buoc string, a, b1, p int64) {
		t.Helper()
		if got := luotBan("test-t372-A"); got != a {
			t.Fatalf("%s: bàn A orders_ahead %d, muốn %d", buoc, got, a)
		}
		if got := luotBan("test-t372-B1"); got != b1 {
			t.Fatalf("%s: bàn B1 orders_ahead %d, muốn %d", buoc, got, b1)
		}
		if got := luotP1(); got != p {
			t.Fatalf("%s: đơn web P1 orders_ahead %d, muốn %d", buoc, got, p)
		}
	}
	kiem("chưa đơn nào gấp", 3, 1, 0)

	// Quầy bấm gấp mọi đơn đã duyệt còn việc của bàn A (tạo sau cùng): A lên đầu; B1 và P1 thấy thêm một lượt.
	if _, err := c.tx.Exec(c.ctx, `
SELECT set_config('shop.actor_person_id', (SELECT min(id) FROM person)::text, true),
       set_config('shop.revision_reason', 'test-t447', true);
INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at)
SELECT o.id, 'staff', now() FROM sales_order o JOIN dining_table d ON d.id = o.dining_table_id
WHERE d.label = 'test-t225-A' AND o.id_if_approved IS NOT NULL AND o.status IN ('confirmed', 'in_progress');`); err != nil {
		t.Fatal(err)
	}
	kiem("bàn A gấp", 0, 2, 1)

	// P1 cũng gấp, bấm trước A một giây: giữa hai đơn gấp, ai bấm trước đứng trước.
	if _, err := c.tx.Exec(c.ctx, `INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at)
VALUES ($1, 'late_pickup', now() - interval '1 second')`, p1); err != nil {
		t.Fatal(err)
	}
	kiem("P1 gấp trước A", 1, 2, 0)

	// Bỏ dấu của bàn A: A về chỗ theo giờ khách tới, sau hai đơn của B và sau P1 (vẫn gấp).
	if _, err := c.tx.Exec(c.ctx, `UPDATE sales_order_urgency u SET cleared_at = now(),
  cleared_by_person_id = (SELECT min(id) FROM person)
FROM sales_order o JOIN dining_table d ON d.id = o.dining_table_id
WHERE u.sales_order_id = o.id AND d.label = 'test-t225-A' AND u.cleared_at IS NULL`); err != nil {
		t.Fatal(err)
	}
	kiem("bỏ gấp bàn A", 3, 1, 0)
}
