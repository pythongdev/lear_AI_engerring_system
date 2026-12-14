package main

import (
	"fmt"
	"testing"
	"time"
)

// T-462 · ADR-159 điểm 3 · 4 (Claude viết trước, 2026-12-13; Codex làm cho xanh, KHÔNG sửa kỳ vọng).
// Dòng gọi lại do trigger của T-461 sinh khi đơn delivery · pickup vào cancelled. Hai cửa, lớp quay_hoac_chu_quan:
//
//	GET  /order-callbacks                    200 {callbacks: [OrderCallbackEntry]} — mọi dòng chưa gọi, không lọc ngày bán,
//	                                         xếp listed_at tăng; mỗi mục: sales_order_id, channel_code, cancel_kind,
//	                                         listed_at, customer_phone, customer_name (null được), customer_needed_at
//	                                         (null được). Không trường tiền nào.
//	POST /orders/{sales_order_id}/callback   thân {"outcome": "reached" | "no_answer"} ⇒ 200 OrderCallback
//	                                         {sales_order_id, cancel_kind, listed_at, called_at, called_by_person_id,
//	                                         call_outcome}. Người gọi là người của phiên, giờ là giờ máy. Bấm lại ⇒ 200,
//	                                         trả dòng như cũ, không ghi đè. Đơn không có dòng gọi lại (kể cả đơn không có)
//	                                         ⇒ 404 order_callback_not_found. outcome lạ ⇒ 400 invalid_request.
//	                                         Người ngoài quầy ⇒ 403 not_on_counter_duty.
//
// Cùng khung P3-12, không t.Parallel. Database be-check dùng chung giữa các test: chỉ xét dòng của đơn test này tạo.
func TestI049_DanhSachCanGoiLaiVaDaGoi(t *testing.T) {
	f := rtSetup(t, time.Hour)
	// Quán chỉ nhận đơn web khi quầy đang xem luồng sự kiện (khuôn TestI008_…).
	f.stream("/counter/events", f.counter)
	so := func(v any) int64 { return int64(v.(float64)) }
	danhSach := func(nguoi int64) []any {
		t.Helper()
		_, b := f.request("GET", "/order-callbacks", nguoi, nil, 200)
		ds, ok := b["callbacks"].([]any)
		if !ok {
			t.Fatalf("GET /order-callbacks phải có mảng callbacks: %v", b)
		}
		return ds
	}
	viTri := func(ds []any, id int64) (int, map[string]any) {
		for i, x := range ds {
			if d := x.(map[string]any); so(d["sales_order_id"]) == id {
				return i, d
			}
		}
		return -1, nil
	}

	// Từ chối một đơn giao đang chờ duyệt ⇒ vào danh sách, loại rejected, kèm số điện thoại.
	tuChoi := so(f.order("delivery", 201)["sales_order_id"])
	f.request("POST", fmt.Sprintf("/orders/%d/rejection", tuChoi), f.counter, map[string]any{}, 200)
	// Duyệt rồi huỷ một đơn mang đi ⇒ loại cancelled.
	huy := so(f.order("pickup", 201)["sales_order_id"])
	f.request("POST", fmt.Sprintf("/orders/%d/approval", huy), f.counter, map[string]any{}, 200)
	f.request("POST", fmt.Sprintf("/orders/%d/cancellation", huy), f.counter, map[string]any{}, 200)
	// Đơn web chưa bị bỏ và đơn tại bàn bị huỷ ⇒ không vào danh sách.
	conSong := so(f.order("delivery", 201)["sales_order_id"])
	taiBan := so(f.order("staff_pos", 201)["sales_order_id"])
	f.execVet(fmt.Sprintf("UPDATE shop.sales_order SET status='cancelled' WHERE id=%d", taiBan))

	ds := danhSach(f.counter)
	iTC, dTC := viTri(ds, tuChoi)
	iH, dH := viTri(ds, huy)
	if dTC == nil || dH == nil {
		t.Fatalf("đơn bị từ chối %d và đơn bị huỷ %d phải có trong danh sách: %v", tuChoi, huy, ds)
	}
	if dTC["cancel_kind"] != "rejected" || dTC["channel_code"] != "delivery" || dTC["customer_phone"] != "0901234567" {
		t.Fatalf("mục đơn bị từ chối: %v", dTC)
	}
	if dH["cancel_kind"] != "cancelled" || dH["channel_code"] != "pickup" || dH["customer_phone"] != "0901234567" {
		t.Fatalf("mục đơn bị huỷ: %v", dH)
	}
	for _, k := range []string{"listed_at", "customer_name", "customer_needed_at"} {
		if _, co := dTC[k]; !co {
			t.Fatalf("mục thiếu khoá %s: %v", k, dTC)
		}
	}
	if dTC["listed_at"] == nil || dTC["customer_needed_at"] == nil || dTC["customer_name"] != nil {
		t.Fatalf("listed_at và customer_needed_at có giá trị, customer_name null (đơn test không khai tên): %v", dTC)
	}
	for _, k := range []string{"total_vnd", "amount_vnd", "lines"} {
		if _, co := dTC[k]; co {
			t.Fatalf("danh sách gọi lại không trả %s: %v", k, dTC)
		}
	}
	if iTC > iH {
		t.Fatalf("xếp listed_at tăng: đơn bị từ chối trước phải đứng trước (%d > %d)", iTC, iH)
	}
	for _, id := range []int64{conSong, taiBan} {
		if i, _ := viTri(ds, id); i >= 0 {
			t.Fatalf("đơn %d không phải đơn web quán bỏ, không được vào danh sách", id)
		}
	}

	// Mục vào danh sách từ hôm trước, chưa gọi ⇒ vẫn được trả, và đứng trước mục mới.
	f.execVet(fmt.Sprintf("UPDATE shop.sales_order_callback SET listed_at = listed_at - interval '2 days' WHERE sales_order_id=%d", huy))
	ds = danhSach(f.ownerID)
	iTC, _ = viTri(ds, tuChoi)
	iH, _ = viTri(ds, huy)
	if iH < 0 || iH > iTC {
		t.Fatalf("mục hôm trước chưa gọi phải còn và đứng trước: huỷ %d, từ chối %d", iH, iTC)
	}

	// Bấm Đã gọi ⇒ dòng có người, giờ, kết quả; rời danh sách.
	cua := fmt.Sprintf("/orders/%d/callback", tuChoi)
	_, b := f.request("POST", cua, f.counter, map[string]any{"outcome": "no_answer"}, 200)
	if so(b["sales_order_id"]) != tuChoi || b["cancel_kind"] != "rejected" || b["call_outcome"] != "no_answer" ||
		b["called_at"] == nil || b["listed_at"] == nil || so(b["called_by_person_id"]) != f.counter {
		t.Fatalf("phản hồi Đã gọi: %v", b)
	}
	luc := b["called_at"]
	if i, _ := viTri(danhSach(f.counter), tuChoi); i >= 0 {
		t.Fatal("đã gọi thì rời danh sách")
	}
	var nguoi int64
	var ketQua string
	if err := f.owner.QueryRow(f.ctx, `SELECT called_by_person_id, call_outcome_code FROM shop.sales_order_callback WHERE sales_order_id=$1`, tuChoi).Scan(&nguoi, &ketQua); err != nil || nguoi != f.counter || ketQua != "no_answer" {
		t.Fatalf("dòng gọi lại phải mang người %d và no_answer: %d %q %v", f.counter, nguoi, ketQua, err)
	}

	// Bấm lại — người khác, kết quả khác ⇒ 200, giữ người gọi đầu, giờ và kết quả đầu.
	_, b = f.request("POST", cua, f.ownerID, map[string]any{"outcome": "reached"}, 200)
	if so(b["called_by_person_id"]) != f.counter || b["call_outcome"] != "no_answer" || b["called_at"] != luc {
		t.Fatalf("bấm lại phải trả dòng như cũ: %v", b)
	}

	// Chủ quán gọi mục còn lại, kết quả reached.
	_, b = f.request("POST", fmt.Sprintf("/orders/%d/callback", huy), f.ownerID, map[string]any{"outcome": "reached"}, 200)
	if so(b["called_by_person_id"]) != f.ownerID || b["call_outcome"] != "reached" {
		t.Fatalf("chủ quán gọi: %v", b)
	}

	// outcome lạ hay thiếu ⇒ 400; đơn không có dòng gọi lại, hay không có đơn ⇒ 404 có tên.
	for _, than := range []map[string]any{{"outcome": "busy"}, {}} {
		_, b = f.request("POST", fmt.Sprintf("/orders/%d/callback", huy), f.counter, than, 400)
		if b["code"] != "invalid_request" {
			t.Fatalf("thân %v: %v", than, b)
		}
	}
	for _, id := range []int64{conSong, taiBan, 999999999} {
		_, b = f.request("POST", fmt.Sprintf("/orders/%d/callback", id), f.counter, map[string]any{"outcome": "reached"}, 404)
		if b["code"] != "order_callback_not_found" {
			t.Fatalf("đơn %d không có dòng gọi lại: %v", id, b)
		}
	}

	// Người không đứng quầy, không phải chủ quán ⇒ 403 ở cả hai cửa.
	_, b = f.request("GET", "/order-callbacks", f.outsider, nil, 403)
	if b["code"] != "not_on_counter_duty" {
		t.Fatalf("GET người ngoài quầy: %v", b)
	}
	_, b = f.request("POST", cua, f.outsider, map[string]any{"outcome": "reached"}, 403)
	if b["code"] != "not_on_counter_duty" {
		t.Fatalf("POST người ngoài quầy: %v", b)
	}
}
