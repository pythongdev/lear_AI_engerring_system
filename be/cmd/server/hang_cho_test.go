// T-218 (F-074): hàng chờ bày đúng dòng đã chụp và tổng backend tính lúc ghi đơn — so với phản hồi của chính
// cửa ghi (I-009: đọc ảnh chụp, không tính lại); duyệt xong, đơn giao sang đơn đang làm với cách trao và số
// việc chưa ra bàn, đủ cho nút rời quán. Cùng khung P3-12, không t.Parallel.
package main

import (
	"crypto/rand"
	"fmt"
	"reflect"
	"slices"
	"testing"
	"time"
)

func TestI009_HangChoBayAnhChupDon(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.stream("/counter/events", f.counter)
	order := f.order("delivery", 201)
	id := order["sales_order_id"]

	_, b := f.request("GET", "/counter/queue", f.counter, nil, 200)
	cho := rtTim(t, b["orders"], "sales_order_id", id)
	if cho == nil {
		t.Fatalf("đơn %v không ở hàng chờ: %v", id, b["orders"])
	}
	if cho["total_vnd"] != order["total_vnd"] || !reflect.DeepEqual(cho["lines"], order["lines"]) {
		t.Fatalf("hàng chờ lệch phản hồi lúc ghi đơn:\n hàng chờ %v · %v\n lúc ghi  %v · %v",
			cho["total_vnd"], cho["lines"], order["total_vnd"], order["lines"])
	}
	if _, ok := b["active_orders"].([]any); !ok {
		t.Fatalf("thiếu active_orders: %v", b)
	}
	if rtTim(t, b["active_orders"], "sales_order_id", id) != nil {
		t.Fatal("đơn chờ xác nhận không phải đơn đang làm")
	}

	donID := int64(id.(float64))
	f.duyetSatHen(donID)
	_, b = f.request("GET", "/counter/queue", f.counter, nil, 200)
	if rtTim(t, b["orders"], "sales_order_id", id) != nil {
		t.Fatal("đơn đã duyệt vẫn ở hàng chờ")
	}
	lam := rtTim(t, b["active_orders"], "sales_order_id", id)
	if lam == nil {
		t.Fatalf("đơn giao đã duyệt không ở đơn đang làm: %v", b["active_orders"])
	}
	if lam["status"] != "in_progress" || lam["channel_code"] != "delivery" || lam["handover_code"] != "door_delivery" ||
		lam["delivery_address"] != "địa chỉ test" || lam["customer_phone"] != "0901234567" {
		t.Fatalf("đơn đang làm: %v", lam)
	}
	if n, ok := lam["unserved_jobs"].(float64); !ok || n < 1 {
		t.Fatalf("đơn vừa duyệt phải còn việc chưa ra bàn: %v", lam["unserved_jobs"])
	}
	if lam["total_vnd"] != order["total_vnd"] || !reflect.DeepEqual(lam["lines"], order["lines"]) {
		t.Fatalf("đơn đang làm lệch phản hồi lúc ghi đơn: %v · %v", lam["total_vnd"], lam["lines"])
	}
}

// VH3-10 (ADR-174; I-019): đơn chờ mang `items` — số cái theo thành phần và nhân — đúng bằng dòng GET /service-board
// sẽ hiện cho chính đơn ấy sau khi duyệt. Hàng chờ tính từ ảnh chụp dòng đơn vì đơn chưa duyệt chưa có việc trạm; test
// này giữ hai phép đếm bằng nhau: nhiều dòng cùng nhân gộp, nhiều nhân, combo có suất, món không nhân, nước chấm của đơn.
func TestI019_DonChoMangSoCaiNhuBangPhucVu(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.stream("/counter/events", f.counter)
	mon := func(ten string) int64 { return f.id("SELECT id FROM shop.menu_item WHERE name=$1", ten) }
	chon := func(nhom, ten string) int64 {
		return f.id("SELECT o.id FROM shop.menu_option o JOIN shop.option_group g ON g.id=o.option_group_id WHERE g.name=$1 AND o.name=$2", nhom, ten)
	}
	dong := func(ten string, so int, opts ...int64) map[string]any {
		if opts == nil {
			opts = []int64{}
		}
		return map[string]any{"menu_item_id": mon(ten), "quantity": so, "option_ids": opts, "is_takeaway": false}
	}
	thit, nhieu, thuong, chay := chon("Nhân", "Thịt"), chon("Lượng nhân", "Nhiều nhân"), chon("Lượng nhân", "Thường"), chon("Nhân", "Chay")

	// Combo thật của dữ liệu mồi, hai suất, phần nhận nhân chọn Chay.
	comboID := f.id("SELECT id FROM shop.menu_combo WHERE name=$1", "Suất trứng chín")
	rows, err := f.owner.Query(f.ctx, `SELECT x.menu_item_id, x.quantity, EXISTS(SELECT 1 FROM shop.menu_item_option_group g
		JOIN shop.option_group n ON n.id=g.option_group_id WHERE g.menu_item_id=x.menu_item_id AND n.name='Nhân')
		FROM shop.menu_combo_item x WHERE x.menu_combo_id=$1 ORDER BY x.id`, comboID)
	if err != nil {
		t.Fatal(err)
	}
	suat := []any{}
	for rows.Next() {
		var id, so int64
		var nhan bool
		if err := rows.Scan(&id, &so, &nhan); err != nil {
			t.Fatal(err)
		}
		opts := []int64{}
		if nhan {
			opts = append(opts, chay)
		}
		suat = append(suat, map[string]any{"menu_item_id": id, "quantity": so * 2, "option_ids": opts})
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		t.Fatal(err)
	}

	gui := func(lines ...any) float64 {
		t.Helper()
		_, out := f.request("POST", "/qr-codes/"+f.qr+"/orders", 0, map[string]any{"submission_code": rtMaGui(t), "lines": lines}, 201)
		return out["sales_order_id"].(float64)
	}
	docItems := func(don float64) []any {
		t.Helper()
		_, b := f.request("GET", "/counter/queue", f.counter, nil, 200)
		cho := rtTim(t, b["orders"], "sales_order_id", don)
		if cho == nil {
			t.Fatalf("đơn %v không ở hàng chờ: %v", don, b["orders"])
		}
		its, ok := cho["items"].([]any)
		if !ok || len(its) == 0 {
			t.Fatalf("đơn chờ phải mang items: %v", cho)
		}
		return its
	}

	don := gui(dong("Bánh cuốn", 2, thit, nhieu), dong("Bánh cuốn", 1, thit, nhieu), dong("Bánh cuốn", 1, thit, thuong),
		dong("Canh bánh cuốn", 2, chon("Rau", "Ít rau")), dong("Giò bán rời", 3),
		map[string]any{"menu_combo_id": comboID, "quantity": 2, "portions": suat, "is_takeaway": false})
	cho := docItems(don)
	nuocCham, gop := 0, false
	for _, v := range cho {
		it := v.(map[string]any)
		if it["served"] != float64(0) || it["missing"] != it["ordered"] || it["ordered"].(float64) < 1 {
			t.Fatalf("đơn chưa duyệt: served 0, missing = ordered: %v", it)
		}
		if it["menu_component_id"] == nil {
			nuocCham++
			if it["ordered"] != float64(1) || it["component_name"] != "nước chấm" {
				t.Fatalf("mỗi đơn đúng một nước chấm: %v", it)
			}
		}
		if ids := rtMa(t, it["filling_option_ids"]); reflect.DeepEqual(ids, rtXep(thit, nhieu)) && it["component_name"] == "Bánh cuốn" {
			gop = it["ordered"] == float64(3) && it["extra_filling"] == true
		}
	}
	if nuocCham != 1 || !gop {
		t.Fatalf("muốn một dòng nước chấm và 3 cái thịt nhiều nhân gộp từ hai dòng: %v", cho)
	}

	// Đơn ngoài bàn cũng mang items; người đọc tự quyết có cộng hay không.
	docItems(f.order("pickup", 201)["sales_order_id"].(float64))

	duyet := func(id float64) {
		t.Helper()
		f.request("POST", fmt.Sprintf("/orders/%d/approval", int64(id)), f.counter, map[string]any{}, 200)
	}
	bang := func() []any {
		t.Helper()
		_, b := f.request("GET", "/service-board", f.counter, nil, 200)
		for _, v := range b["sessions"].([]any) {
			s := v.(map[string]any)
			for _, x := range s["tables"].([]any) {
				if x.(map[string]any)["dining_table_id"] == float64(f.table) {
					return s["items"].([]any)
				}
			}
		}
		t.Fatalf("bàn %d không có phiên trên bảng phục vụ: %v", f.table, b["sessions"])
		return nil
	}
	duyet(don)
	if sau := bang(); !reflect.DeepEqual(cho, sau) {
		t.Fatalf("items của đơn chờ lệch bảng phục vụ sau khi duyệt:\n hàng chờ %v\n bảng     %v", cho, sau)
	}

	// Gọi thêm: hàng chờ chỉ đếm đơn mới, không lẫn phần của phiên; duyệt xong bảng = cũ + đơn thêm.
	them := gui(dong("Bánh cuốn", 4, thit, nhieu))
	if tong := rtTongDat(docItems(them)); tong != 5 {
		t.Fatalf("đơn thêm 4 cái và một nước chấm, items đếm %v", tong)
	}
	truoc := rtTongDat(bang())
	duyet(them)
	if sau := rtTongDat(bang()); sau != truoc+5 {
		t.Fatalf("bảng sau khi duyệt đơn thêm: %v, muốn %v", sau, truoc+5)
	}
}

func rtTongDat(items []any) float64 {
	n := 0.0
	for _, v := range items {
		n += v.(map[string]any)["ordered"].(float64)
	}
	return n
}

func rtXep(ids ...int64) []int64 { slices.Sort(ids); return ids }

func rtMaGui(t *testing.T) string {
	t.Helper()
	var id [16]byte
	if _, err := rand.Read(id[:]); err != nil {
		t.Fatal(err)
	}
	return fmt.Sprintf("%x-%x-%x-%x-%x", id[:4], id[4:6], id[6:8], id[8:10], id[10:])
}
