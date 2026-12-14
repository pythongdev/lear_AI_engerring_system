package main

import (
	"fmt"
	"net/http"
	"testing"
	"time"
)

// T-447 · ADR-158 điểm 2 · 3 (Claude viết trước, 2026-12-11; Codex làm cho xanh, KHÔNG sửa kỳ vọng).
// Hai cửa, lớp quay_hoac_chu_quan, cùng hình phản hồi OrderUrgency {sales_order_id, urgent_since: Instant | null}:
//
//	POST /orders/{sales_order_id}/urgency           thân {"reason": "staff" | "late_pickup"}
//	POST /orders/{sales_order_id}/urgency/clearing  không thân
//
// Đơn không ở confirmed · in_progress ⇒ 409 order_transition_not_allowed (tên ràng buộc
// sales_order_urgency_order_state_check của T-446 ánh xạ về mã ấy). GET /counter/queue: mỗi active_orders mang
// urgent_since và xếp theo sales_order_queue_key; GET /customer-accounts/current/orders: orders_ahead đếm theo khoá ấy.
// Cùng khung P3-12, không t.Parallel.
func TestI004_DonGapDungDauHangVaDemVaoLuot(t *testing.T) {
	f := rtSetup(t, time.Hour)
	so := func(v any) int64 { return int64(v.(float64)) }

	// Khách có tài khoản đặt đơn web trước; quầy duyệt.
	kh := &http.Cookie{Name: cookieKhach, Value: f.dangKyKhach(soKhach(t))}
	ma := f.donWeb(kh)
	cuaKhach := f.idCuaMa(ma)
	f.request("POST", fmt.Sprintf("/orders/%d/approval", cuaKhach), f.counter, map[string]any{}, 200)
	luotKhach := func() int64 {
		t.Helper()
		st, b, _ := f.goiKhach("GET", "/customer-accounts/current/orders", nil, kh)
		if st != http.StatusOK {
			t.Fatalf("lịch sử khách: %d %v", st, b)
		}
		d := rtTim(t, b["orders"], "sales_order_id", float64(cuaKhach))
		if d == nil || d["orders_ahead"] == nil {
			t.Fatalf("đơn khách %d phải có orders_ahead: %v", cuaKhach, b["orders"])
		}
		return so(d["orders_ahead"])
	}
	truoc := luotKhach()

	// Hai đơn tạo sau đơn của khách, quầy duyệt cả hai.
	o1 := so(f.order("delivery", 201)["sales_order_id"])
	o2 := so(f.order("pickup", 201)["sales_order_id"])
	for _, id := range []int64{o1, o2} {
		f.request("POST", fmt.Sprintf("/orders/%d/approval", id), f.counter, map[string]any{}, 200)
	}
	if got := luotKhach(); got != truoc {
		t.Fatalf("đơn thường tạo sau không đứng trước khách: orders_ahead %d, muốn %d", got, truoc)
	}
	viTri := func(id int64) (int, map[string]any) {
		t.Helper()
		_, b := f.request("GET", "/counter/queue", f.counter, nil, 200)
		ds, _ := b["active_orders"].([]any)
		for i, x := range ds {
			if d := x.(map[string]any); so(d["sales_order_id"]) == id {
				if _, co := d["urgent_since"]; !co {
					t.Fatalf("active_orders thiếu khoá urgent_since: %v", d)
				}
				return i, d
			}
		}
		t.Fatalf("đơn %d không ở active_orders: %v", id, ds)
		return -1, nil
	}
	if i1, d1 := viTri(o1); d1["urgent_since"] != nil {
		t.Fatalf("đơn chưa gấp phải có urgent_since null: %v", d1)
	} else if i2, _ := viTri(o2); i1 > i2 {
		t.Fatalf("chưa gấp: o1 tạo trước phải đứng trước o2 (%d > %d)", i1, i2)
	}

	// Quầy bấm gấp o2: lên trước o1 và trước đơn của khách; khách thấy thêm một lượt.
	gap := fmt.Sprintf("/orders/%d/urgency", o2)
	_, b := f.request("POST", gap, f.counter, map[string]any{"reason": "staff"}, 200)
	if so(b["sales_order_id"]) != o2 || b["urgent_since"] == nil {
		t.Fatalf("phản hồi gấp: %v", b)
	}
	luc := b["urgent_since"]
	i1, _ := viTri(o1)
	i2, d2 := viTri(o2)
	ik, _ := viTri(cuaKhach)
	if i2 > i1 || i2 > ik || d2["urgent_since"] != luc {
		t.Fatalf("đơn gấp phải đứng trước o1 và đơn khách, urgent_since %v: vị trí o2 %d, o1 %d, khách %d, %v", luc, i2, i1, ik, d2)
	}
	if got := luotKhach(); got != truoc+1 {
		t.Fatalf("đơn gấp phải được đếm vào lượt của khách: orders_ahead %d, muốn %d", got, truoc+1)
	}

	// Bấm lại (kể cả chủ quán, lý do khác): 200, giữ mốc cũ, không thêm dòng.
	_, b = f.request("POST", gap, f.ownerID, map[string]any{"reason": "late_pickup"}, 200)
	if b["urgent_since"] != luc {
		t.Fatalf("bấm lại phải giữ urgent_since %v; có %v", luc, b["urgent_since"])
	}
	var dong int64
	if err := f.owner.QueryRow(f.ctx, `SELECT count(*) FROM shop.sales_order_urgency WHERE sales_order_id=$1`, o2).Scan(&dong); err != nil || dong != 1 {
		t.Fatalf("bấm lại phải không thêm dòng: %d %v", dong, err)
	}

	// Chủ quán bỏ gấp: o2 về sau o1, khách về số cũ; dòng còn, có người bỏ.
	bo := fmt.Sprintf("/orders/%d/urgency/clearing", o2)
	_, b = f.request("POST", bo, f.ownerID, nil, 200)
	if b["urgent_since"] != nil {
		t.Fatalf("bỏ gấp phải trả urgent_since null: %v", b)
	}
	if i1, _ := viTri(o1); func() bool { i2, _ := viTri(o2); return i2 < i1 }() {
		t.Fatal("bỏ gấp: o2 phải về sau o1")
	}
	if got := luotKhach(); got != truoc {
		t.Fatalf("bỏ gấp: orders_ahead %d, muốn %d", got, truoc)
	}
	var nguoiBo int64
	if err := f.owner.QueryRow(f.ctx, `SELECT cleared_by_person_id FROM shop.sales_order_urgency WHERE sales_order_id=$1`, o2).Scan(&nguoiBo); err != nil || nguoiBo != f.ownerID {
		t.Fatalf("dòng bỏ gấp phải còn và mang người bỏ %d: %d %v", f.ownerID, nguoiBo, err)
	}
	// Bỏ khi không gấp: 200, không đổi gì.
	f.request("POST", bo, f.counter, nil, 200)

	// Lý do lạ ⇒ 400; người ngoài quầy ⇒ 403; đơn không có ⇒ 404.
	_, b = f.request("POST", gap, f.counter, map[string]any{"reason": "vip"}, 400)
	if b["code"] != "invalid_request" {
		t.Fatalf("lý do lạ: %v", b)
	}
	for _, p := range []string{gap, bo} {
		_, b = f.request("POST", p, f.outsider, map[string]any{"reason": "staff"}, 403)
		if b["code"] != "not_on_counter_duty" {
			t.Fatalf("%s người ngoài quầy: %v", p, b)
		}
	}
	_, b = f.request("POST", "/orders/999999999/urgency", f.counter, map[string]any{"reason": "staff"}, 404)
	if b["code"] != "sales_order_not_found" {
		t.Fatalf("đơn không có: %v", b)
	}

	// Đơn chưa duyệt, đang giao (đã qua bếp) hay đã huỷ ⇒ 409 order_transition_not_allowed.
	cho := so(f.order("pickup", 201)["sales_order_id"])
	xong := so(f.order("delivery", 201)["sales_order_id"])
	huy := so(f.order("delivery", 201)["sales_order_id"])
	f.request("POST", fmt.Sprintf("/orders/%d/rejection", huy), f.counter, map[string]any{}, 200)
	f.request("POST", fmt.Sprintf("/orders/%d/approval", xong), f.counter, map[string]any{}, 200)
	f.execVet(fmt.Sprintf("UPDATE shop.sales_order SET status='delivering' WHERE id=%d", xong))
	for _, id := range []int64{cho, xong, huy} {
		_, b = f.request("POST", fmt.Sprintf("/orders/%d/urgency", id), f.counter, map[string]any{"reason": "staff"}, 409)
		if b["code"] != "order_transition_not_allowed" {
			t.Fatalf("đơn %d không đủ điều kiện gấp: %v", id, b)
		}
	}
}
