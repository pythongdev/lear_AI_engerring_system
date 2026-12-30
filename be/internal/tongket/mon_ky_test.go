package tongket

// TKY-05 — món lên, món xuống, món mới, món đã ngừng và hai dấu hiệu khách thấy ngon. Dữ liệu ở năm 1994, trước mọi ngày mẫu của gói, trong giao
// dịch lùi lại sau ca, nên ngày đầu tiên có số luôn là của file này.

import (
	"context"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

const monKyFixture = `
SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_mon(ten text, them text DEFAULT '1993-01-01', ngung text DEFAULT NULL) RETURNS bigint LANGUAGE sql AS $$
 INSERT INTO menu_item(name,created_at,first_sold_at,discontinued_at) VALUES('tky05 '||ten,them::timestamptz,them::timestamptz,ngung::timestamptz) RETURNING id $$;
CREATE FUNCTION pg_temp.t_goi(o bigint, ten text, q integer) RETURNS void LANGUAGE plpgsql AS $$
DECLARE m bigint; l bigint; cha bigint;
BEGIN
 SELECT id INTO m FROM menu_combo WHERE name = 'tky05 '||ten;
 IF m IS NOT NULL THEN
  INSERT INTO order_line(sales_order_id,menu_combo_id,quantity,item_name,unit_price_vnd) VALUES(o,m,q,'tên cũ',100) RETURNING id INTO l;
  SELECT menu_item_id INTO m FROM menu_combo_item WHERE menu_combo_id = m; cha := l;
 ELSE SELECT id INTO STRICT m FROM menu_item WHERE name = 'tky05 '||ten;
 END IF;
 INSERT INTO order_line(sales_order_id,menu_item_id,quantity,item_name,unit_price_vnd,component_count,parent_order_line_id) VALUES(o,m,q,'tên cũ',100,1,cha) RETURNING id INTO l;
 INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
 SELECT l,1,1,id,'tên cũ',1,false,100 FROM menu_component WHERE name = 'tky05 bánh';
END $$;
CREATE FUNCTION pg_temp.t_mang(ngay date, ten text, q integer) RETURNS void LANGUAGE plpgsql AS $$
DECLARE hd bigint := pg_temp.t_bill(ngay, 1000);
BEGIN PERFORM pg_temp.t_goi((SELECT sales_order_id FROM bill WHERE id = hd), ten, q); END $$;
CREATE FUNCTION pg_temp.t_ban(ngay date) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE s bigint; BEGIN
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed) SELECT s,id,true FROM dining_table WHERE label = 'tky05 bàn';
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,100,100,ngay,ngay+time '09:00');
 RETURN s;
END $$;
CREATE FUNCTION pg_temp.t_don(s bigint, ngay date, tt text DEFAULT 'completed') RETURNS bigint LANGUAGE sql AS $$
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 SELECT 'staff_pos',tt,s,id,gen_random_uuid()::text,ngay+time '08:00' FROM dining_table WHERE label = 'tky05 bàn' RETURNING id $$;
DO $$
DECLARE d date; s bigint; o bigint; c bigint;
BEGIN
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tky05 bánh',1,false);
 INSERT INTO dining_table(label) VALUES('tky05 bàn');
 PERFORM pg_temp.t_mon('lên'), pg_temp.t_mon('đều'), pg_temp.t_mon('trong suất'), pg_temp.t_mon('xuống'), pg_temp.t_mon('chưa bán'), pg_temp.t_mon('không ai gọi'),
  pg_temp.t_mon('mới','1994-03-14'), pg_temp.t_mon('nhập máy sau','1994-03-12'), pg_temp.t_mon('ngừng','1993-01-01','1994-03-15'), pg_temp.t_mon('ngừng sau','1993-01-01','1994-06-01');
 FOR c IN 1..2 LOOP
  INSERT INTO menu_combo(name,price_vnd,created_at) VALUES('tky05 suất '||c,100,'1993-01-01') RETURNING id INTO o;
  INSERT INTO menu_combo_item(menu_combo_id,menu_item_id,quantity) SELECT o,id,1 FROM menu_item WHERE name = CASE c WHEN 1 THEN 'tky05 trong suất' ELSE 'tky05 ngừng' END;
 END LOOP;
 PERFORM pg_temp.t_bill('1994-01-01',1000), pg_temp.t_mang('1994-03-07','nhập máy sau',8), pg_temp.t_mang('1994-03-14','nhập máy sau',4);
 -- Tuần trước, thứ Hai tới thứ Năm: bốn ngày bán. Thứ Sáu nằm ngoài khoảng so.
 FOR d IN SELECT n::date FROM generate_series(date '1994-03-07', date '1994-03-10', interval '1 day') n LOOP
  PERFORM pg_temp.t_mang(d,'lên',10), pg_temp.t_mang(d,'đều',10), pg_temp.t_mang(d,'xuống',2), pg_temp.t_mang(d,'ngừng',1), pg_temp.t_mang(d,'ngừng sau',1), pg_temp.t_mang(d,'suất 1',3), pg_temp.t_mang(d,'suất 2',3);
 END LOOP;
 PERFORM pg_temp.t_mang('1994-03-11','lên',99);
 -- Tuần này tới thứ Năm 17/3, chỉ bán hai ngày.
 PERFORM pg_temp.t_mang('1994-03-14','lên',17), pg_temp.t_mang('1994-03-14','đều',19), pg_temp.t_mang('1994-03-14','chưa bán',1), pg_temp.t_mang('1994-03-14','mới',5),
  pg_temp.t_mang('1994-03-14','ngừng',1), pg_temp.t_mang('1994-03-14','ngừng sau',2), pg_temp.t_mang('1994-03-14','suất 1',5), pg_temp.t_mang('1994-03-14','suất 2',5);
 -- Ba phiên bàn gọi món lên: một phiên gọi lại ở đơn sau, một phiên có đơn sau đã huỷ, một phiên gọi hai dòng trong cùng một đơn.
 s := pg_temp.t_ban('1994-03-15'); PERFORM pg_temp.t_goi(pg_temp.t_don(s,'1994-03-15'),'lên',1), pg_temp.t_goi(pg_temp.t_don(s,'1994-03-15'),'lên',1);
 s := pg_temp.t_ban('1994-03-15'); PERFORM pg_temp.t_goi(pg_temp.t_don(s,'1994-03-15'),'lên',1), pg_temp.t_goi(pg_temp.t_don(s,'1994-03-15','cancelled'),'lên',9);
 s := pg_temp.t_ban('1994-03-15'); o := pg_temp.t_don(s,'1994-03-15'); PERFORM pg_temp.t_goi(o,'lên',1), pg_temp.t_goi(o,'lên',1);
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`

// Ba tài khoản lưu suất 1; một đã bỏ tim, một đã xoá tài khoản. Tài khoản đầu lưu hai lần vẫn đếm một.
const luuMonFixture = `
DO $$
DECLARE a bigint; cb bigint; i int;
BEGIN
 SELECT id INTO cb FROM menu_combo WHERE name = 'tky05 suất 1';
 FOR i IN 1..3 LOOP
  INSERT INTO customer_account(phone,display_name) VALUES('09000005'||lpad(i::text,2,'0'),'khách') RETURNING id INTO a;
  INSERT INTO customer_favourite_line(customer_account_id,menu_combo_id,quantity) VALUES(a,cb,1);
  IF i = 1 THEN INSERT INTO customer_favourite_line(customer_account_id,menu_combo_id,quantity) VALUES(a,cb,2); END IF;
  IF i = 2 THEN UPDATE customer_favourite_line SET removed_at = now() WHERE customer_account_id = a; END IF;
  IF i = 3 THEN UPDATE customer_account SET deleted_at = now(), deleted_phone = phone, phone = NULL WHERE id = a; END IF;
 END LOOP;
END $$;`

func TestI014_MonCuaKyBangBestSellersVaDoiTheoNgayBan(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `SELECT set_config('shop.actor_person_id',(SELECT min(id)::text FROM person),true),set_config('shop.revision_reason','thử',true)`)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, monKyFixture)
	runFixture(t, tx, luuMonFixture)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(homNay, period, date string) MonCuaKy {
		t.Helper()
		moc, e := time.ParseInLocation("2006-01-02 15:04", homNay+" 12:30", loc)
		if e != nil {
			t.Fatal(e)
		}
		out, e := docMonKy(ctx, tx, moc.UTC(), period, date)
		if e != nil {
			t.Fatal(e)
		}
		so, e := newRepository(tx).docKhoang(ctx, out.Period.From, out.Period.To)
		if e != nil {
			t.Fatal(e)
		}
		// A1: số bán bằng best_sellers của cùng khoảng, không thừa món nào có bán.
		mon, suat := map[int64]int64{}, map[int64]int64{}
		for _, x := range out.Items {
			if x.Quantity > 0 {
				mon[x.ID] = x.Quantity
			}
		}
		for _, x := range out.Combos {
			if x.Quantity > 0 {
				suat[x.ID] = x.Quantity
			}
		}
		if !reflect.DeepEqual(mon, demMon(so)) || !reflect.DeepEqual(suat, demSuat(so)) {
			t.Fatalf("%s %s: món %v %v, best_sellers %+v", period, date, mon, suat, so.BestSellers)
		}
		return out
	}
	type dong struct {
		so             int64
		nay, cu, huong string
		doi            int64
	}
	chu := func(p *string) string {
		if p == nil {
			return "null"
		}
		return *p
	}
	xem := func(ds []MonTrongKy) map[string]dong {
		out := map[string]dong{}
		for _, x := range ds {
			d := dong{so: x.Quantity, nay: chu(x.PerSaleDay), cu: chu(x.BasePerSaleDay), huong: x.Movement, doi: 999}
			if x.ChangePercent != nil {
				d.doi = *x.ChangePercent
			}
			out[x.Name[len("tky05 "):]] = d
		}
		return out
	}

	tuan := doc("1994-03-17", "week", "1994-03-17")
	if tuan.Period.SaleDays != 2 || tuan.Base != (NenMon{From: "1994-03-07", To: "1994-03-10", SaleDays: 4, Comparable: true}) {
		t.Fatalf("nền tuần: %+v %+v", tuan.Period, tuan.Base)
	}
	muon := map[string]dong{
		"lên":          {22, "11.0", "10.0", MonLen, 10},
		"đều":          {19, "9.5", "10.0", MonDeu, -5},
		"xuống":        {0, "0.0", "2.0", MonXuong, -100},
		"chưa bán":     {1, "0.5", "0.0", MonChuaBan, 999},
		"mới":          {5, "2.5", "0.0", MonMoi, 999},
		"ngừng":        {6, "3.0", "4.0", MonNgung, 999},
		"nhập máy sau": {4, "2.0", "2.0", MonDeu, 0},
		"trong suất":   {5, "2.5", "3.0", MonXuong, -17},
		"ngừng sau":    {2, "1.0", "1.0", MonDeu, 0},
	}
	if co := xem(tuan.Items); !reflect.DeepEqual(co, muon) {
		t.Fatalf("món:\n có %+v\n cần %+v", co, muon)
	}
	if co, can := xem(tuan.Combos), (map[string]dong{"suất 1": {5, "2.5", "3.0", MonXuong, -17}, "suất 2": {5, "2.5", "3.0", MonNgung, 999}}); !reflect.DeepEqual(co, can) {
		t.Fatalf("suất: %+v", co)
	}
	for i := 1; i < len(tuan.Items); i++ {
		a, b := tuan.Items[i-1], tuan.Items[i]
		if a.Quantity < b.Quantity || a.Quantity == b.Quantity && a.ID > b.ID {
			t.Fatalf("thứ tự: %+v trước %+v", a, b)
		}
	}
	// A3: chỉ con số; món không ai lưu, không ai gọi lại thì không bày.
	if len(tuan.Likes) != 2 {
		t.Fatalf("dấu hiệu: %+v", tuan.Likes)
	}
	if x := tuan.Likes[0]; x.Kind != "combo" || x.Name != "tky05 suất 1" || x.SavedAccounts != 1 || x.Sessions != 0 || x.ReorderPercent != nil {
		t.Fatalf("lưu món: %+v", x)
	}
	if x := tuan.Likes[1]; x.Kind != "item" || x.Name != "tky05 lên" || x.SavedAccounts != 0 || x.Sessions != 3 || x.Reordered != 1 || x.ReorderPercent == nil || *x.ReorderPercent != 33 {
		t.Fatalf("gọi lại: %+v", x)
	}

	// Kỳ năm so quý đầu của chính năm ấy, chỉ khi quý ấy đã qua.
	if x := doc("1994-03-31", "year", "1994-03-31"); x.Base.Comparable || x.Items[0].Movement != MonChuaBiet || x.Items[0].BasePerSaleDay != nil || x.Items[0].ChangePercent != nil {
		t.Fatalf("năm chưa hết quý đầu: %+v %+v", x.Base, x.Items[0])
	}
	nam := doc("1994-04-05", "year", "1994-02-01")
	if nam.Base != (NenMon{From: "1994-01-01", To: "1994-03-31", SaleDays: 8, Comparable: true}) || xem(nam.Items)["lên"].huong != MonDeu || xem(nam.Items)["mới"].huong != MonMoi {
		t.Fatalf("năm: %+v %+v", nam.Base, xem(nam.Items))
	}
	// Tháng 2 so tháng 1, kỳ không bán ngày nào: danh sách rỗng, không phải null.
	hai := doc("1994-03-17", "month", "1994-02-10")
	if hai.Items == nil || hai.Combos == nil || len(hai.Items)+len(hai.Combos) != 0 || hai.Period.SaleDays != 0 {
		t.Fatalf("tháng trống: %+v", hai)
	}
	// Trước ngày đầu tiên có số thì không có nền để so.
	if x := doc("1994-03-17", "month", "1994-01-05"); x.Base.Comparable {
		t.Fatalf("tháng đầu: %+v", x.Base)
	}
}

// Sáng thứ Hai mới bán hai món, mỗi món một phần: chưa ngày nào xong nên không món nào lên hay xuống. Hôm sau thì chỉ thứ Hai được đem so.
func TestI014_MonKhongSoNgayDangBanDo(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `SELECT set_config('shop.actor_person_id',(SELECT min(id)::text FROM person),true),set_config('shop.revision_reason','thử',true)`)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, monKyFixture)
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED; SELECT pg_temp.t_mang('1994-03-21','lên',12), pg_temp.t_mang('1994-03-21','đều',1), pg_temp.t_mang('1994-03-22','lên',1)`)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(ngay, gio int) (MonCuaKy, map[string]MonTrongKy) {
		t.Helper()
		luc := time.Date(1994, 3, ngay, gio, 30, 0, 0, loc)
		out, e := docMonKy(ctx, tx, luc.UTC(), "week", luc.Format(time.DateOnly))
		if e != nil {
			t.Fatal(e)
		}
		ds := map[string]MonTrongKy{}
		for _, x := range out.Items {
			ds[x.Name] = x
		}
		return out, ds
	}
	out, ds := doc(21, 6)
	if out.Period.SaleDays != 1 || out.Pace != (NhipMon{"1994-03-20", 0}) || !out.Base.Comparable {
		t.Fatalf("sáng thứ Hai: %+v %+v", out.Pace, out.Base)
	}
	for ten, x := range ds {
		if x.Movement == MonXuong || x.Movement == MonLen || x.ChangePercent != nil || x.PerSaleDay != nil {
			t.Errorf("%s: %+v", ten, x)
		}
	}
	if ds["tky05 lên"].Quantity != 12 {
		t.Fatal("số đã bán vẫn phải kể cả hôm nay")
	}
	if out, ds = doc(21, 11); out.Pace != (NhipMon{"1994-03-21", 1}) || *ds["tky05 lên"].PerSaleDay != "12.0" {
		t.Fatalf("hết giờ bán thứ Hai: %+v %+v", out.Pace, ds["tky05 lên"])
	}
	if out, ds = doc(22, 8); out.Period.SaleDays != 2 || out.Pace != (NhipMon{"1994-03-21", 1}) || *ds["tky05 lên"].PerSaleDay != "12.0" || ds["tky05 lên"].Quantity != 13 {
		t.Fatalf("sáng thứ Ba: %+v %+v", out.Pace, ds["tky05 lên"])
	}
}

// Hai tuần bán giống hệt nhau, cuối tuần gấp đôi ngày thường: giờ nào xem cũng là đều, kể cả khi hôm nay chưa bán xong.
func TestI014_CuoiTuanDongKhongLamMonThanhXuong(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `SELECT set_config('shop.actor_person_id',(SELECT min(id)::text FROM person),true),set_config('shop.revision_reason','thử',true)`)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, monKyFixture)
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED;
DO $$ BEGIN
 FOR i IN 0..6 LOOP
  PERFORM pg_temp.t_mang(date '1994-03-07'+i,'không ai gọi',CASE WHEN i < 5 THEN 10 ELSE 20 END), pg_temp.t_mang(date '1994-03-14'+i,'không ai gọi',CASE WHEN i < 5 THEN 10 ELSE 20 END);
 END LOOP;
END $$;`)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	for _, c := range []struct {
		ngay, gio int
		den       string
		so        int64
	}{{15, 8, "1994-03-07", 1}, {19, 8, "1994-03-11", 5}, {19, 12, "1994-03-12", 6}, {20, 8, "1994-03-12", 6}, {20, 12, "1994-03-13", 7}} {
		luc := time.Date(1994, 3, c.ngay, c.gio, 30, 0, 0, loc)
		out, e := docMonKy(ctx, tx, luc.UTC(), "week", luc.Format(time.DateOnly))
		if e != nil {
			t.Fatal(e)
		}
		if out.Base.To != c.den || out.Base.SaleDays != c.so || out.Pace.SaleDays != c.so {
			t.Errorf("%s: so %+v với %+v", luc, out.Pace, out.Base)
		}
		for _, x := range out.Items {
			if x.Name == "tky05 không ai gọi" && (x.Movement != MonDeu || *x.ChangePercent != 0) {
				t.Errorf("%s: %+v", luc, x)
			}
		}
	}
}

func TestI014_MocLenXuongDungTamPhanTram(t *testing.T) {
	ky := MonCuaKy{Base: NenMon{From: "1994-03-07", SaleDays: 1, Comparable: true}, Pace: NhipMon{SaleDays: 1}}
	for so, muon := range map[int64]string{108: MonLen, 107: MonDeu, 100: MonDeu, 93: MonDeu, 92: MonXuong} {
		if g, _ := huongMon(ky, mocMon{them: "1993-01-01"}, so, 100); g != muon {
			t.Errorf("%d so với 100: ra %s, cần %s", so, g, muon)
		}
	}
}
