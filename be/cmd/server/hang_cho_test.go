// T-218 (F-074): hàng chờ bày đúng dòng đã chụp và tổng backend tính lúc ghi đơn — so với phản hồi của chính
// cửa ghi (I-009: đọc ảnh chụp, không tính lại); duyệt xong, đơn giao sang đơn đang làm với cách trao và số
// việc chưa ra bàn, đủ cho nút rời quán. Cùng khung P3-12, không t.Parallel.
package main

import (
	"bytes"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"net/http"
	"reflect"
	"slices"
	"testing"
	"time"

	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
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
	phien := func() map[string]any {
		t.Helper()
		_, b := f.request("GET", "/service-board", f.counter, nil, 200)
		for _, v := range b["sessions"].([]any) {
			s := v.(map[string]any)
			for _, x := range s["tables"].([]any) {
				if x.(map[string]any)["dining_table_id"] == float64(f.table) {
					return s
				}
			}
		}
		t.Fatalf("bàn %d không có phiên trên bảng phục vụ: %v", f.table, b["sessions"])
		return nil
	}
	bang := func() []any { t.Helper(); return phien()["items"].([]any) }
	// VDB-07: lượt trên bảng phục vụ mang đúng items ấy cả trước lẫn sau khi duyệt.
	luot := func() any {
		t.Helper()
		r := rtTim(t, phien()["rounds"], "sales_order_id", don)
		if r == nil {
			t.Fatalf("đơn %v không có lượt nào trên bảng phục vụ", don)
		}
		return r["items"]
	}
	if x := luot(); !reflect.DeepEqual(any(cho), x) {
		t.Fatalf("items của lượt chưa duyệt lệch hàng chờ:\n hàng chờ %v\n lượt     %v", cho, x)
	}
	duyet(don)
	if sau := bang(); !reflect.DeepEqual(cho, sau) {
		t.Fatalf("items của đơn chờ lệch bảng phục vụ sau khi duyệt:\n hàng chờ %v\n bảng     %v", cho, sau)
	}
	if x := luot(); !reflect.DeepEqual(any(cho), x) {
		t.Fatalf("items của lượt lệch sau khi duyệt:\n trước %v\n sau   %v", cho, x)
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

// VDB-05 (I-005, I-014, I-015): đơn không bàn đi hết đường của nó bằng đúng số hàng chờ trả, FE không cộng gì. Đơn đến lấy
// đã trả trước một phần: bếp xong → đưa món → trao, thu phần còn lại. Đơn giao: bếp xong → rời quán → giao xong.
func TestI005_DonKhongBanThuBangSoHangCho(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.stream("/counter/events", f.counter)
	so := func(v any) int64 { return int64(v.(float64)) }
	doc := func(id any) map[string]any {
		_, b := f.request("GET", "/counter/queue", f.counter, nil, 200)
		return rtTim(t, b["active_orders"], "sales_order_id", id)
	}
	for _, kenh := range []string{"pickup", "delivery"} {
		t.Run(kenh, func(t *testing.T) {
			order := f.order(kenh, 201)
			key := order["sales_order_id"]
			id, tong := so(key), so(order["total_vnd"])
			f.duyetSatHen(id)
			d := doc(key)
			if so(d["pending_jobs"]) != so(d["unserved_jobs"]) || so(d["pending_jobs"]) < 1 || len(d["made_items"].([]any)) != 0 ||
				so(d["prepaid_cash_vnd"]) != 0 || so(d["prepaid_transfer_vnd"]) != 0 || so(d["remaining_due_vnd"]) != tong {
				t.Fatalf("đơn vừa duyệt: %v", d)
			}
			f.request("POST", fmt.Sprintf("/orders/%d/prepayment", id), f.counter, map[string]any{"cash_vnd": 1000, "transfer_vnd": 2000}, 201)
			d = doc(key)
			if so(d["prepaid_cash_vnd"]) != 1000 || so(d["prepaid_transfer_vnd"]) != 2000 || so(d["remaining_due_vnd"]) != tong-3000 {
				t.Fatalf("sau trả trước: %v", d)
			}
			cua := fmt.Sprintf("/orders/%d/handover", id)
			thu := map[string]any{"cash_vnd": d["remaining_due_vnd"], "transfer_vnd": 0, "prepaid_cash_vnd": d["prepaid_cash_vnd"], "prepaid_transfer_vnd": d["prepaid_transfer_vnd"]}
			if kenh == "delivery" {
				f.code(fmt.Sprintf("/orders/%d/departure", id), f.counter, "delivery_jobs_not_made")
			} else if _, b := f.request("POST", cua, f.counter, thu, 409); b["code"] != "order_jobs_not_served" {
				t.Fatalf("trao khi bếp chưa xong: %v", b)
			}
			f.lamXong(id)
			d = doc(key)
			if so(d["pending_jobs"]) != 0 || so(d["unserved_jobs"]) < 1 || len(d["made_items"].([]any)) < 1 {
				t.Fatalf("bếp xong: %v", d)
			}
			// Tên và số của phần đã làm khớp dòng đơn đã chụp; nước chấm là một phần riêng của đơn.
			muon := map[string]int64{"nước chấm": 1}
			for _, l := range d["lines"].([]any) {
				l := l.(map[string]any)
				for _, c := range l["components"].([]any) {
					c := c.(map[string]any)
					var coTram bool
					if err := f.owner.QueryRow(f.ctx, "SELECT EXISTS(SELECT 1 FROM shop.menu_component_station WHERE menu_component_id=$1)", so(c["menu_component_id"])).Scan(&coTram); err != nil {
						t.Fatal(err)
					}
					if coTram {
						muon[c["component_name"].(string)] += so(l["quantity"]) * so(c["quantity"])
					}
				}
			}
			co := map[string]int64{}
			for _, m := range d["made_items"].([]any) {
				m := m.(map[string]any)
				co[m["component_name"].(string)] = so(m["quantity"])
			}
			if !reflect.DeepEqual(co, muon) {
				t.Fatalf("made_items %v, muốn %v", co, muon)
			}
			if kenh == "delivery" {
				f.request("POST", fmt.Sprintf("/orders/%d/departure", id), f.counter, nil, 200)
				cua = fmt.Sprintf("/orders/%d/delivered", id)
			} else {
				_, b := f.request("GET", "/production-board", f.counter, nil, 200)
				items := []any{}
				for _, r := range b["rows"].([]any) {
					r := r.(map[string]any)
					for _, p := range r["parts"].([]any) {
						if p := p.(map[string]any); p["sales_order_id"] == key && so(p["made"]) > 0 {
							items = append(items, map[string]any{"station_code": r["station_code"], "menu_component_id": r["menu_component_id"], "filling_option_ids": r["filling_option_ids"], "quantity": p["made"]})
						}
					}
				}
				f.request("POST", "/served-marks", f.counter, map[string]any{"sales_order_id": id, "items": items}, 200)
			}
			if d = doc(key); so(d["unserved_jobs"]) != 0 {
				t.Fatalf("đã đưa món: %v", d)
			}
			// Doanh thu ngày (số khối Bán hàng của Quản lý hôm nay hiện) tăng đúng tổng đơn, kể cả phần đã trả trước.
			ban := func() int64 {
				_, b := f.request("GET", "/owner-period-summary?period=day", f.ownerID, nil, 200)
				return so(b["current"].(map[string]any)["revenue"].(map[string]any)["total_vnd"])
			}
			truoc := ban()
			_, b := f.request("POST", cua, f.counter, thu, 201)
			if sau := ban(); sau-truoc != tong {
				t.Fatalf("doanh thu tăng %d, muốn %d", sau-truoc, tong)
			}
			if so(b["due_vnd"]) != tong {
				t.Fatalf("hoá đơn: %v", b)
			}
			if d := doc(key); d != nil {
				t.Fatalf("đơn đã trao còn ở hàng chờ: %v", d)
			}
			if _, b := f.request("POST", cua, f.counter, thu, 409); b["code"] != "order_transition_not_allowed" {
				t.Fatalf("bấm lần hai: %v", b)
			}
			if n := f.id("SELECT count(*) FROM shop.bill WHERE sales_order_id=$1", id); n != 1 {
				t.Fatalf("%d hoá đơn, muốn đúng một", n)
			}
		})
	}
}

// VDB-05 A3: huỷ đơn web đang làm thì đơn rời hàng chờ và hiện ở danh sách cần gọi lại.
func TestI005_HuyDonWebHienOCanGoiLai(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.stream("/counter/events", f.counter)
	key := f.order("pickup", 201)["sales_order_id"]
	id := int64(key.(float64))
	f.duyetSatHen(id)
	f.request("POST", fmt.Sprintf("/orders/%d/cancellation", id), f.counter, nil, 200)
	_, b := f.request("GET", "/counter/queue", f.counter, nil, 200)
	if rtTim(t, b["active_orders"], "sales_order_id", key) != nil {
		t.Fatal("đơn đã huỷ còn ở đơn đang làm")
	}
	_, b = f.request("GET", "/order-callbacks", f.counter, nil, 200)
	if rtTim(t, b["callbacks"], "sales_order_id", key) == nil {
		t.Fatalf("đơn web đã huỷ không ở danh sách cần gọi lại: %v", b)
	}
}

// lamXong bấm một mẻ cho mọi việc bếp còn chờ của đơn.
func (f *rtFixture) lamXong(id int64) {
	f.t.Helper()
	rows, err := f.owner.Query(f.ctx, "SELECT id FROM shop.station_job WHERE sales_order_id=$1 AND status='pending' ORDER BY id", id)
	if err != nil {
		f.t.Fatal(err)
	}
	ids := []int64{}
	for rows.Next() {
		var v int64
		if err := rows.Scan(&v); err != nil {
			f.t.Fatal(err)
		}
		ids = append(ids, v)
	}
	if err := rows.Err(); err != nil {
		f.t.Fatal(err)
	}
	f.request("POST", "/production-batches", f.counter, map[string]any{"station_job_ids": ids}, 201)
}

// VDB-05 (I-005), ca của người duyệt: khách trả trước nhiều hơn tổng đơn thì hàng chờ nói phần dư, hoá đơn chỉ dùng phần của đơn, khoản trả trước còn
// đúng phần dư; hai người bấm Giao xong cùng lúc vẫn một hoá đơn; thứ qua hai trạm chỉ đếm một lần ở made_items.
func TestI005_TraTruocDuHaiNguoiCungGiaoXong(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.stream("/counter/events", f.counter)
	order := f.order("delivery", 201)
	key := order["sales_order_id"]
	id, tong := int64(key.(float64)), int64(order["total_vnd"].(float64))
	f.duyetSatHen(id)
	if n := f.id(`SELECT count(*) FROM (SELECT 1 FROM shop.station_job WHERE sales_order_id=$1 AND order_line_component_id IS NOT NULL
		GROUP BY order_line_component_id HAVING count(DISTINCT station_code) > 1) x`, id); n == 0 {
		t.Fatal("đơn mẫu không có thứ nào qua hai trạm, ca này không kiểm được made_items")
	}
	f.request("POST", fmt.Sprintf("/orders/%d/prepayment", id), f.counter, map[string]any{"cash_vnd": tong - 1000, "transfer_vnd": 3000}, 201)
	f.lamXong(id)
	f.request("POST", fmt.Sprintf("/orders/%d/departure", id), f.counter, nil, 200)
	_, b := f.request("GET", "/counter/queue", f.counter, nil, 200)
	d := rtTim(t, b["active_orders"], "sales_order_id", key)
	for k, muon := range map[string]int64{"prepaid_cash_vnd": tong - 1000, "prepaid_transfer_vnd": 1000, "remaining_due_vnd": 0, "prepaid_surplus_vnd": 2000} {
		if int64(d[k].(float64)) != muon {
			t.Fatalf("%s = %v, muốn %d", k, d[k], muon)
		}
	}
	var co int64
	for _, m := range d["made_items"].([]any) {
		co += int64(m.(map[string]any)["quantity"].(float64))
	}
	if muon := f.id(`SELECT sum(so) FROM (SELECT max(so) AS so FROM (SELECT order_line_component_id AS c, station_code, count(*) AS so
		FROM shop.station_job WHERE sales_order_id=$1 GROUP BY 1, 2) x GROUP BY c) y`, id); co != muon {
		t.Fatalf("made_items cộng được %d cái, muốn %d", co, muon)
	}

	thu, err := json.Marshal(map[string]any{"cash_vnd": 0, "transfer_vnd": 0, "prepaid_cash_vnd": d["prepaid_cash_vnd"], "prepaid_transfer_vnd": d["prepaid_transfer_vnd"]})
	if err != nil {
		t.Fatal(err)
	}
	const may = 5
	phien := testhelper.Session(t, f.counter)
	bat, ma := make(chan struct{}), make(chan int, may)
	for range may {
		go func() {
			<-bat
			req, err := http.NewRequestWithContext(f.ctx, "POST", fmt.Sprintf("%s/orders/%d/delivered", f.server.URL, id), bytes.NewReader(thu))
			if err != nil {
				ma <- 0
				return
			}
			req.Header.Set("Content-Type", "application/json")
			req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: phien})
			res, err := http.DefaultClient.Do(req)
			if err != nil {
				ma <- 0
				return
			}
			res.Body.Close()
			ma <- res.StatusCode
		}()
	}
	close(bat)
	dem := map[int]int{}
	for range may {
		dem[<-ma]++
	}
	if dem[http.StatusCreated] != 1 || dem[http.StatusConflict] != may-1 {
		t.Fatalf("%d máy cùng bấm: %v, muốn đúng một 201 còn lại 409", may, dem)
	}
	if n := f.id("SELECT count(*) FROM shop.bill WHERE sales_order_id=$1", id); n != 1 {
		t.Fatalf("%d hoá đơn, muốn đúng một", n)
	}
	if n := f.id(`SELECT u.cash_after_vnd + u.transfer_after_vnd FROM shop.prepayment_use u JOIN shop.prepayment p ON p.id=u.prepayment_id
		WHERE p.sales_order_id=$1 ORDER BY u.use_no DESC LIMIT 1`, id); n != 2000 {
		t.Fatalf("khoản trả trước còn %d, muốn 2000 để trả lại khách", n)
	}
}
