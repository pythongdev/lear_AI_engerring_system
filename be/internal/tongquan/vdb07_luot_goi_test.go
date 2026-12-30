package tongquan

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"reflect"
	"slices"
	"strings"
	"testing"
	"time"
)

// VDB-07 (ADR-188 điểm 3, 9; Claude viết trước khi làm, 2026-12-29): từng lượt của bàn, một hàng chờ theo giờ khách tới, các mốc chờ.

//go:embed testdata/hang_theo_gio_khach_toi.sql
var hangTheoGioKhachToi string

func vdb07Dung(t *testing.T) theoDoiCanh {
	t.Helper()
	c := luotDung(t)
	if _, err := c.tx.Exec(c.ctx, hangTheoGioKhachToi); err != nil {
		t.Fatal(err)
	}
	return c.docLai(t)
}

func (c theoDoiCanh) docLai(t *testing.T) theoDoiCanh {
	t.Helper()
	bang, err := docBang(c.ctx, c.tx, c.ngay)
	if err != nil {
		t.Fatal(err)
	}
	c.bang = bang
	return c
}

func (c theoDoiCanh) moc(t *testing.T, cau string, thamSo ...any) time.Time {
	t.Helper()
	var x time.Time
	if err := c.tx.QueryRow(c.ctx, cau, thamSo...).Scan(&x); err != nil {
		t.Fatal(err)
	}
	return x
}

// tenHang: "H2/1" là lượt 1 của bàn H2, "W" là đơn ngoài bàn; chỉ lấy các đơn của fixture VDB-07.
func (c theoDoiCanh) tenHang(t *testing.T) []string {
	t.Helper()
	out := []string{}
	for _, h := range c.bang.Queue {
		if h.TableSessionID == nil {
			var web bool
			if err := c.tx.QueryRow(c.ctx, `SELECT customer_phone='0900700020' FROM sales_order WHERE id=$1`, h.SalesOrderID).Scan(&web); err != nil {
				t.Fatal(err)
			}
			if h.RoundNo != nil {
				t.Fatalf("đơn ngoài bàn không có số lượt: %+v", h)
			}
			if web {
				out = append(out, "W")
			}
			continue
		}
		for _, s := range c.bang.Sessions {
			if s.TableSessionID == *h.TableSessionID && strings.HasPrefix(s.Tables[0].Label, "test-vdb07-") {
				out = append(out, fmt.Sprintf("%s/%d", strings.TrimPrefix(s.Tables[0].Label, "test-vdb07-"), *h.RoundNo))
			}
		}
	}
	return out
}

func khoaMon(i ThuCuaBan) string {
	ma := "null"
	if i.MenuComponentID != nil {
		ma = fmt.Sprint(*i.MenuComponentID)
	}
	return fmt.Sprint(ma, i.FillingOptionIDs)
}

// A1: cộng mọi lượt đã duyệt ra đúng items, lines, lines_total_vnd của phiên.
func kiemLuotCongRaPhien(t *testing.T, bang BangVanHanh) {
	t.Helper()
	for _, s := range bang.Sessions {
		cong, muon := map[string]ThuCuaBan{}, map[string]ThuCuaBan{}
		var tien int64
		dong := []map[string]any{}
		for i, r := range s.Rounds {
			if r.RoundNo != i+1 {
				t.Fatalf("phiên %d: round_no phải là 1..n, lượt thứ %d có %d", s.TableSessionID, i+1, r.RoundNo)
			}
			if r.Status == "awaiting_counter" {
				continue
			}
			tien += r.TotalVnd
			for _, d := range dongJSON(t, r.Lines) {
				if _, ok := d["is_takeaway"].(bool); !ok {
					t.Fatalf("dòng của lượt thiếu is_takeaway: %v", d)
				}
				// VDB-12: năm trường chỉ bảng quán có, để bớt món và đổi dấu mang về; điện thoại khách không thấy.
				for _, k := range []string{"is_takeaway", "order_line_id", "unserved_quantity", "unfinished_quantity", "uniform_portions"} {
					if _, ok := d[k]; !ok {
						t.Fatalf("dòng của lượt thiếu %s: %v", k, d)
					}
					delete(d, k)
				}
				dong = append(dong, d)
			}
			for _, m := range r.Items {
				x := cong[khoaMon(m)]
				x.Ordered, x.Served, x.Missing, x.ExtraFilling = x.Ordered+m.Ordered, x.Served+m.Served, x.Missing+m.Missing, x.ExtraFilling || m.ExtraFilling
				x.ComponentName = m.ComponentName
				cong[khoaMon(m)] = x
			}
		}
		for _, m := range s.Items {
			muon[khoaMon(m)] = ThuCuaBan{ComponentName: m.ComponentName, Ordered: m.Ordered, Served: m.Served, Missing: m.Missing, ExtraFilling: m.ExtraFilling}
		}
		if !reflect.DeepEqual(cong, muon) {
			t.Fatalf("phiên %d: cộng các lượt khác items\n có  %+v\n muốn %+v", s.TableSessionID, cong, muon)
		}
		if tien != s.LinesTotalVnd || !sameLines(dong, dongJSON(t, s.Lines)) {
			t.Fatalf("phiên %d: tiền hay dòng của các lượt lệch phiên: %d/%d\n có  %v\n muốn %s", s.TableSessionID, tien, s.LinesTotalVnd, dong, s.Lines)
		}
	}
}

// lines của phiên xếp theo mã đơn, lượt xếp theo giờ gửi; so như hai tập.
func sameLines(a, b []map[string]any) bool {
	chu := func(ds []map[string]any) []string {
		out := []string{}
		for _, d := range ds {
			raw, _ := json.Marshal(d)
			out = append(out, string(raw))
		}
		slices.Sort(out)
		return out
	}
	return slices.Equal(chu(a), chu(b))
}

func TestI019_LuotCuaBanCongRaDungPhien(t *testing.T) {
	c := vdb07Dung(t)
	kiemLuotCongRaPhien(t, c.bang)
	h2 := phienCuaBan(t, c.bang, "test-vdb07-H2")
	if len(h2.Rounds) != 2 {
		t.Fatalf("bàn H2 muốn hai lượt, có %+v", h2.Rounds)
	}
	r1, r2 := h2.Rounds[0], h2.Rounds[1]
	if r1.SalesOrderID == 0 || r1.SalesOrderID == r2.SalesOrderID || r1.Status != "in_kitchen" || r1.UrgentSince != nil {
		t.Fatalf("lượt 1 của H2: %+v", r1)
	}
	so := func(r LuotCuaBan, ten string) (dat, ra int64) {
		for _, i := range r.Items {
			if i.ComponentName == ten {
				dat, ra = dat+i.Ordered, ra+i.Served
			}
		}
		return
	}
	if dat, ra := so(r1, "test-t225-banh"); dat != 2 || ra != 2 {
		t.Fatalf("lượt 1: bánh đặt 2 ra 2, có %d, %d", dat, ra)
	}
	if dat, ra := so(r2, "test-t225-banh"); dat != 2 || ra != 0 {
		t.Fatalf("lượt 2: bánh đặt 2 ra 0, có %d, %d", dat, ra)
	}
	mang := []any{}
	for _, r := range h2.Rounds {
		for _, d := range dongJSON(t, r.Lines) {
			mang = append(mang, d["is_takeaway"])
		}
	}
	if !reflect.DeepEqual(mang, []any{false, false, false, true}) {
		t.Fatalf("chỉ dòng canh của lượt 2 là mang về, có %v", mang)
	}
	// Lượt chưa duyệt chưa có việc trạm: số cái đếm từ dòng đơn, chưa ra cái nào, và không vào items của phiên.
	cho := phienCuaBan(t, c.bang, "test-vdb07-H4").Rounds[0]
	if cho.Status != "awaiting_counter" {
		t.Fatalf("lượt 1 của H4 phải chờ duyệt: %+v", cho)
	}
	duyet := phienCuaBan(t, c.bang, "test-vdb07-H4").Rounds[1]
	if !reflect.DeepEqual(cho.Items, duyet.Items) {
		t.Fatalf("hai lượt cùng món, chưa ra gì, phải cùng items\n chờ duyệt %+v\n đã duyệt  %+v", cho.Items, duyet.Items)
	}
	if s := phienCuaBan(t, c.bang, "test-t225-C"); s.Rounds == nil || len(s.Rounds) != 0 {
		t.Fatalf("phiên chưa có đơn phải trả rounds = [], có %+v", s.Rounds)
	}
}

// A3 (ADR-188 điểm 3).
func TestI004_HangChoTheoGioKhachToi(t *testing.T) {
	c := vdb07Dung(t)
	// H2 tới +5s nên lượt gọi thêm +31s trước H3 tới +30s; H4 gửi +10s chưa có gì nên lượt +40s vẫn trước đơn web +20s.
	if got, muon := c.tenHang(t), []string{"H2/1", "H2/2", "H4/2", "W", "H3/1"}; !slices.Equal(got, muon) {
		t.Fatalf("hàng %v, muốn %v", got, muon)
	}
	for _, h := range c.bang.Queue {
		if h.TableSessionID == nil && !h.ArrivedAt.Equal(h.SentAt) {
			t.Fatalf("đơn ngoài bàn: giờ khách tới là giờ đặt; có %+v", h)
		}
	}
	// Gấp chỉ đẩy đúng lượt được bấm; urgent_since có ở cả hàng và lượt.
	if _, err := c.tx.Exec(c.ctx, `SELECT set_config('shop.actor_person_id', (SELECT min(id) FROM person)::text, true), set_config('shop.revision_reason', 'test-vdb07', true)`); err != nil {
		t.Fatal(err)
	}
	h3 := phienCuaBan(t, c.bang, "test-vdb07-H3").Rounds[0].SalesOrderID
	if _, err := c.tx.Exec(c.ctx, `INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at) VALUES ($1, 'staff', now())`, h3); err != nil {
		t.Fatal(err)
	}
	c = c.docLai(t)
	if got, muon := c.tenHang(t), []string{"H3/1", "H2/1", "H2/2", "H4/2", "W"}; !slices.Equal(got, muon) || c.bang.Queue[0].SalesOrderID != h3 {
		t.Fatalf("H3 gấp phải đứng đầu cả hàng: %v, muốn %v", got, muon)
	}
	if r := phienCuaBan(t, c.bang, "test-vdb07-H3").Rounds[0]; r.UrgentSince == nil || c.bang.Queue[0].UrgentSince == nil || !r.UrgentSince.Equal(*c.bang.Queue[0].UrgentSince) {
		t.Fatalf("urgent_since phải có và bằng nhau ở lượt và ở hàng: %+v, %+v", r, c.bang.Queue[0])
	}
}

// A4: số khách thấy cộng một đúng bằng vị trí ở hàng của quán, cho mọi bàn và mọi đơn ngoài bàn đang có trong hàng; ngoài hàng thì null.
func TestI004_LuotTruocKhopViTriHangQuan(t *testing.T) {
	c := vdb07Dung(t)
	viTri := func(khop func(MucHang) bool) *int64 {
		for i, h := range c.bang.Queue {
			if khop(h) {
				return so(int64(i))
			}
		}
		return nil
	}
	trong := 0
	for _, ma := range []struct{ code, nhan string }{{"test-t372-A", "test-t225-A"}, {"test-t372-B1", "test-t225-B1"}, {"test-t372-C", "test-t225-C"},
		{"test-t372-F", "test-t372-F"}, {"test-qr02-G", "test-qr02-G"}, {"test-vdb07-H2", "test-vdb07-H2"}, {"test-vdb07-H3", "test-vdb07-H3"}, {"test-vdb07-H4", "test-vdb07-H4"}} {
		phien := phienCuaBan(t, c.bang, ma.nhan).TableSessionID
		muon := viTri(func(h MucHang) bool { return h.TableSessionID != nil && *h.TableSessionID == phien })
		if got := c.doc(t, ma.code).Session.OrdersAhead; deref(got) != deref(muon) {
			t.Fatalf("%s: khách thấy %v lượt trước, hàng quán nói %v", ma.nhan, deref(got), deref(muon))
		}
		if muon != nil {
			trong++
		}
	}
	rows, err := c.tx.Query(c.ctx, `SELECT id FROM sales_order WHERE table_session_id IS NULL`)
	if err != nil {
		t.Fatal(err)
	}
	var ngoai []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			t.Fatal(err)
		}
		ngoai = append(ngoai, id)
	}
	if rows.Err() != nil {
		t.Fatal(rows.Err())
	}
	for _, id := range ngoai {
		muon := viTri(func(h MucHang) bool { return h.SalesOrderID == id })
		got, err := luotTruocDon(c.ctx, c.tx, c.ngay, id)
		if err != nil || deref(got) != deref(muon) {
			t.Fatalf("đơn ngoài bàn %d: khách thấy %v lượt trước, hàng quán nói %v (%v)", id, deref(got), deref(muon), err)
		}
		if muon != nil {
			trong++
		}
	}
	if trong < 7 {
		t.Fatalf("fixture phải có ít nhất bảy khách trong hàng, có %d", trong)
	}
}

// ADR-148 điểm 3: hàng chỉ có đơn của ngày bán hiện tại; bàn bỏ quên từ hôm trước không đứng trong hàng, nên khách của nó nhận null.
func TestI004_BanBoQuenKhongVaoHang(t *testing.T) {
	c := vdb07Dung(t)
	h3 := phienCuaBan(t, c.bang, "test-vdb07-H3")
	if _, err := c.tx.Exec(c.ctx, `SELECT set_config('shop.actor_person_id', (SELECT min(id) FROM person)::text, true), set_config('shop.revision_reason', 'test-vdb07', true)`); err != nil {
		t.Fatal(err)
	}
	if _, err := c.tx.Exec(c.ctx, `UPDATE sales_order SET created_at = now() - interval '2 days' WHERE table_session_id = $1`, h3.TableSessionID); err != nil {
		t.Fatal(err)
	}
	c = c.docLai(t)
	if got, muon := c.tenHang(t), []string{"H2/1", "H2/2", "H4/2", "W"}; !slices.Equal(got, muon) {
		t.Fatalf("hàng %v, muốn %v", got, muon)
	}
	if n := c.doc(t, "test-vdb07-H3").Session.OrdersAhead; n != nil {
		t.Fatalf("bàn bỏ quên: orders_ahead phải null, có %d", *n)
	}
	if s := phienCuaBan(t, c.bang, "test-vdb07-H3"); s.ArrivedAt == nil || s.UnservedSince == nil || !s.UnservedSince.Equal(*s.ArrivedAt) {
		t.Fatalf("bàn bỏ quên vẫn phải có mốc chờ: %+v", s)
	}
}

// Bàn hôm trước chưa đóng mà hôm nay có khách mới quét mã: đơn mới vào phiên cũ, nhưng chỗ trong hàng tính từ lượt đầu của hôm nay.
func TestI004_BanBoQuenCoKhachMoiKhongChenHang(t *testing.T) {
	c := vdb07Dung(t)
	h4 := phienCuaBan(t, c.bang, "test-vdb07-H4")
	if _, err := c.tx.Exec(c.ctx, `SELECT set_config('shop.actor_person_id', (SELECT min(id) FROM person)::text, true), set_config('shop.revision_reason', 'test-vdb07', true)`); err != nil {
		t.Fatal(err)
	}
	// Lượt gửi giây 10 thành của khách hôm kia; lượt giây 40 là của khách mới, tới sau H3 (giây 30).
	if _, err := c.tx.Exec(c.ctx, `UPDATE sales_order SET created_at = now() - interval '2 days' WHERE table_session_id = $1 AND id_if_approved IS NULL`, h4.TableSessionID); err != nil {
		t.Fatal(err)
	}
	c = c.docLai(t)
	if got, muon := c.tenHang(t), []string{"H2/1", "H2/2", "W", "H3/1", "H4/2"}; !slices.Equal(got, muon) {
		t.Fatalf("hàng %v, muốn %v", got, muon)
	}
	cuoi := c.bang.Queue[len(c.bang.Queue)-1]
	if !cuoi.ArrivedAt.Equal(cuoi.SentAt) {
		t.Fatalf("khách mới tới lúc gửi lượt đầu hôm nay: arrived_at %v, sent_at %v", cuoi.ArrivedAt, cuoi.SentAt)
	}
	if n := c.doc(t, "test-vdb07-H4").Session.OrdersAhead; n == nil || int(*n) != len(c.bang.Queue)-1 {
		t.Fatalf("khách mới ở bàn bỏ quên phải thấy %d lượt trước, có %v", len(c.bang.Queue)-1, n)
	}
	if s := phienCuaBan(t, c.bang, "test-vdb07-H4"); s.ArrivedAt == nil || !s.ArrivedAt.Before(cuoi.ArrivedAt.Add(-24*time.Hour)) {
		t.Fatalf("giờ khách tới của cả phiên vẫn phải là hôm kia để báo đỏ: %v", s.ArrivedAt)
	}
}

// A2: giờ khách tới, giờ mở phiên, giờ bắt đầu chờ món, chờ trả tiền, chờ dọn; mốc nào không có thì null.
func TestI004_MocChoCuaBan(t *testing.T) {
	c := vdb07Dung(t)
	gui := func(giay int) time.Time {
		return c.moc(t, `SELECT now() + make_interval(secs => $1)`, giay)
	}
	bang := func(ten string, got *time.Time, muon time.Time) {
		t.Helper()
		if got == nil || !got.Equal(muon) {
			t.Fatalf("%s: có %v, muốn %v", ten, got, muon)
		}
	}
	h2, h4 := phienCuaBan(t, c.bang, "test-vdb07-H2"), phienCuaBan(t, c.bang, "test-vdb07-H4")
	bang("H2 giờ khách tới", h2.ArrivedAt, gui(5))
	bang("H2 chờ món từ lượt 1 (canh chưa ra)", h2.UnservedSince, gui(5))
	bang("H4 giờ khách tới tính cả lượt chưa duyệt", h4.ArrivedAt, gui(10))
	bang("H4 chờ món chỉ xét lượt đã duyệt", h4.UnservedSince, gui(40))
	bang("H4 giờ gọi giữ nghĩa cũ: đơn đã duyệt sớm nhất", h4.FirstOrderedAt, gui(40))
	trong := phienCuaBan(t, c.bang, "test-t225-C")
	if trong.ArrivedAt != nil || trong.UnservedSince != nil || trong.AwaitingPaymentSince != nil {
		t.Fatalf("bàn mở chưa gọi: ba mốc phải null, có %+v", trong)
	}
	if muon := c.moc(t, `SELECT created_at FROM table_session WHERE id=$1`, trong.TableSessionID); !trong.OpenedAt.Equal(muon) {
		t.Fatalf("giờ mở phiên %v, muốn %v", trong.OpenedAt, muon)
	}
	// Lượt 1 ra nốt canh: mốc chờ món nhảy sang lượt 2.
	if _, err := c.tx.Exec(c.ctx, `SELECT set_config('shop.actor_person_id', (SELECT min(id) FROM person)::text, true), set_config('shop.revision_reason', 'test-vdb07', true)`); err != nil {
		t.Fatal(err)
	}
	if _, err := c.tx.Exec(c.ctx, `SET CONSTRAINTS ALL DEFERRED;
DO $$ DECLARE j record; b bigint; BEGIN
 FOR j IN SELECT v.id FROM station_job v JOIN sales_order o ON o.id=v.sales_order_id JOIN dining_table d ON d.id=o.dining_table_id
  WHERE d.label='test-vdb07-H2' AND v.status='pending' AND o.created_at = now() + interval '5 seconds' LOOP
  INSERT INTO production_batch DEFAULT VALUES RETURNING id INTO b;
  INSERT INTO production_batch_item(production_batch_id,made_for_station_job_id,station_job_id) VALUES (b,j.id,j.id);
  UPDATE station_job SET status='made' WHERE id=j.id; UPDATE station_job SET status='served' WHERE id=j.id;
 END LOOP; END $$;
SET CONSTRAINTS ALL IMMEDIATE;`); err != nil {
		t.Fatal(err)
	}
	c = c.docLai(t)
	bang("H2 chờ món từ lượt 2", phienCuaBan(t, c.bang, "test-vdb07-H2").UnservedSince, gui(31))

	// Chờ trả tiền: mốc là lần bấm Tính tiền gần nhất, đọc từ vết của phiên; khách gọi thêm rồi bấm lại thì lấy lần sau.
	id := h2.TableSessionID
	doi := func(st string) {
		t.Helper()
		if _, err := c.tx.Exec(c.ctx, `UPDATE table_session SET status=$2 WHERE id=$1`, id, st); err != nil {
			t.Fatal(err)
		}
	}
	doi("awaiting_payment")
	c = c.docLai(t)
	bang("H2 chờ trả tiền", phienCuaBan(t, c.bang, "test-vdb07-H2").AwaitingPaymentSince, c.moc(t, `SELECT now()`))
	doi("serving")
	if s := phienCuaBan(t, c.docLai(t).bang, "test-vdb07-H2"); s.AwaitingPaymentSince != nil {
		t.Fatalf("phiên quay lại phục vụ thì hết chờ trả tiền, có %v", s.AwaitingPaymentSince)
	}

	// Chờ dọn: bàn E của phiên S4 đã đóng, chưa dọn; mốc là lúc ghi hoá đơn của phiên ấy.
	var e int64
	if err := c.tx.QueryRow(c.ctx, `SELECT id FROM dining_table WHERE label='test-t225-E'`).Scan(&e); err != nil {
		t.Fatal(err)
	}
	don := func(b BangVanHanh) *BanChoDon {
		for _, x := range b.CleaningTables {
			if x.DiningTableID == e {
				return &x
			}
		}
		return nil
	}
	dong := c.moc(t, `SELECT b.created_at FROM bill b JOIN table_session_member m ON m.table_session_id=b.table_session_id WHERE m.dining_table_id=$1`, e)
	if x := don(c.bang); x == nil || !x.ClosedAt.Equal(dong) {
		t.Fatalf("bàn E chờ dọn từ %v, có %+v", dong, x)
	}
	if _, err := c.tx.Exec(c.ctx, `UPDATE table_session_member SET cleaned_at=now() WHERE dining_table_id=$1`, e); err != nil {
		t.Fatal(err)
	}
	if x := don(c.docLai(t).bang); x != nil {
		t.Fatalf("bàn đã dọn không còn ở danh sách chờ dọn: %+v", x)
	}
}

// A5: lượt của khách có thêm items cùng nguồn với bảng quán, không có mã đơn, dấu gấp hay giờ của bàn khác.
func TestI002_LuotKhachCungSoVoiBangQuan(t *testing.T) {
	c := vdb07Dung(t)
	quan := phienCuaBan(t, c.bang, "test-vdb07-H2")
	khach := c.doc(t, "test-vdb07-H2")
	if len(khach.Session.Rounds) != len(quan.Rounds) {
		t.Fatalf("số lượt lệch: %d, %d", len(khach.Session.Rounds), len(quan.Rounds))
	}
	for i, r := range khach.Session.Rounds {
		if q := quan.Rounds[i]; !reflect.DeepEqual(r.Items, q.Items) || r.Status != q.Status || r.TotalVnd != q.TotalVnd || !r.CreatedAt.Equal(q.CreatedAt) {
			t.Fatalf("lượt %d lệch bảng quán\n khách %+v\n quán  %+v", i+1, r, q)
		}
	}
	raw, err := json.Marshal(khach)
	if err != nil {
		t.Fatal(err)
	}
	for _, cam := range []string{"sales_order_id", "table_session_id", "queue", "arrived_at", "urgent", "test-vdb07-H3", "dining_table_id"} {
		if strings.Contains(string(raw), cam) {
			t.Fatalf("phản hồi của khách chứa %q: %s", cam, raw)
		}
	}
}
