// TQ3-09: số cái đã bán theo thành phần, số đơn mỗi kênh, cờ suất. Claude viết trước code.
package tongket

import (
	"context"
	"reflect"
	"testing"
)

// Bảy dòng của shop-facts §4.5; tên món cố ý không chứa chữ "suất" để cờ không thể suy từ tên.
const bayDongFixture = `
SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_dong(o bigint, m bigint, q integer, parent bigint DEFAULT NULL) RETURNS bigint
LANGUAGE plpgsql AS $$
DECLARE l bigint; n integer;
BEGIN
 SELECT count(*) INTO n FROM menu_item_component WHERE menu_item_id = m;
 INSERT INTO order_line(sales_order_id,menu_item_id,quantity,item_name,unit_price_vnd,component_count,parent_order_line_id)
 VALUES(o,m,q,'tên cũ',100,n,parent) RETURNING id INTO l;
 INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
 SELECT l, row_number() OVER (ORDER BY c.id), n, c.menu_component_id, 'tên cũ', c.quantity, false, 100
 FROM menu_item_component c WHERE c.menu_item_id = m;
 RETURN l;
END $$;
DO $$
DECLARE banh bigint; trung bigint; gio bigint; canh bigint;
 m_banh bigint; m_trung bigint; m_gio bigint; m_giole bigint; m_trungle bigint; m_canh bigint; cb bigint;
 o bigint; r bigint; s bigint; tab bigint; b bigint;
BEGIN
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tq309 bánh',1,true) RETURNING id INTO banh;
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tq309 trứng',1,true) RETURNING id INTO trung;
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tq309 giò',1,false) RETURNING id INTO gio;
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tq309 canh',0,false) RETURNING id INTO canh;
 INSERT INTO menu_item(name) VALUES('tq309-a bánh') RETURNING id INTO m_banh;
 INSERT INTO menu_item(name) VALUES('tq309-b trứng') RETURNING id INTO m_trung;
 INSERT INTO menu_item(name) VALUES('tq309-c giò') RETURNING id INTO m_gio;
 INSERT INTO menu_item(name) VALUES('tq309-d giò rời') RETURNING id INTO m_giole;
 INSERT INTO menu_item(name) VALUES('tq309-e trứng rời') RETURNING id INTO m_trungle;
 INSERT INTO menu_item(name) VALUES('tq309-f canh') RETURNING id INTO m_canh;
 INSERT INTO menu_item_component(menu_item_id,menu_component_id,quantity) VALUES
  (m_banh,banh,1),(m_trung,trung,1),(m_trung,banh,4),(m_gio,gio,1),(m_gio,banh,4),(m_giole,gio,1),(m_trungle,trung,1),(m_canh,canh,1);
 INSERT INTO menu_combo(name,price_vnd) VALUES('tq309 đầy đủ',100) RETURNING id INTO cb;
 INSERT INTO menu_combo_item(menu_combo_id,menu_item_id,quantity) VALUES(cb,m_banh,3),(cb,m_trungle,1),(cb,m_giole,1);
 -- Đơn đến lấy: 2 suất trứng, 1 bánh, 1 giò rời, 1 trứng rời, 2 canh, 2 combo (con giữ số đã nhân số suất).
 b:=pg_temp.t_bill('2186-08-01',1000,'pickup'); SELECT sales_order_id INTO o FROM bill WHERE id=b;
 PERFORM pg_temp.t_dong(o,m_trung,2); PERFORM pg_temp.t_dong(o,m_banh,1); PERFORM pg_temp.t_dong(o,m_giole,1);
 PERFORM pg_temp.t_dong(o,m_trungle,1); PERFORM pg_temp.t_dong(o,m_canh,2);
 INSERT INTO order_line(sales_order_id,menu_combo_id,quantity,item_name,unit_price_vnd) VALUES(o,cb,2,'tên cũ',100) RETURNING id INTO r;
 PERFORM pg_temp.t_dong(o,m_banh,6,r); PERFORM pg_temp.t_dong(o,m_trungle,2,r); PERFORM pg_temp.t_dong(o,m_giole,2,r);
 -- Phiên bàn: một hoá đơn, hai đơn sống (1 suất giò) và một đơn huỷ không đếm.
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO dining_table(label) VALUES('tq309 bàn') RETURNING id INTO tab;
 INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed) VALUES(s,tab,true);
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,100,100,'2186-08-01','2186-08-01T09:00:00+07');
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 VALUES('staff_pos','completed',s,tab,gen_random_uuid()::text,'2186-08-01T08:00:00+07') RETURNING id INTO o;
 PERFORM pg_temp.t_dong(o,m_gio,1);
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 VALUES('staff_pos','completed',s,tab,gen_random_uuid()::text,'2186-08-01T08:10:00+07') RETURNING id INTO o;
 PERFORM pg_temp.t_dong(o,m_banh,1);
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 VALUES('staff_pos','cancelled',s,tab,gen_random_uuid()::text,'2186-08-01T08:20:00+07') RETURNING id INTO o;
 PERFORM pg_temp.t_dong(o,m_trung,50);
 PERFORM pg_temp.t_bill('2186-08-01',2000,'delivery'); PERFORM pg_temp.t_bill('2186-08-01',3000,'delivery');
 -- Chưa có hoá đơn, và hoá đơn ngày khác: không đếm.
 o:=pg_temp.t_order('2186-08-01'); PERFORM pg_temp.t_dong(o,m_trung,40);
 b:=pg_temp.t_bill('2186-08-02',100); SELECT sales_order_id INTO o FROM bill WHERE id=b; PERFORM pg_temp.t_dong(o,m_canh,7);
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`

func TestQC14_SoCaiDaBanDonMoiKenhVaCoSuat(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, bayDongFixture)
	repo := newRepository(tx)
	got, err := repo.docKhoang(context.Background(), "2186-08-01", "2186-08-01")
	if err != nil {
		t.Fatal(err)
	}
	so := map[string]int64{}
	for i, c := range got.SoldComponents {
		so[c.Name] = c.Quantity
		if c.MenuComponentID <= 0 || (i > 0 && got.SoldComponents[i-1].Quantity < c.Quantity) {
			t.Errorf("thành phần phải có id và xếp số cái giảm dần: %+v", got.SoldComponents)
		}
	}
	// Bánh: 2×4 + 1 + combo 6 + suất giò 4 + 1 = 20; trứng: 2 + 1 + 2 = 5; giò: 1 + 2 + 1 = 4; canh: 2.
	if muon := map[string]int64{"tq309 bánh": 20, "tq309 trứng": 5, "tq309 giò": 4, "tq309 canh": 2}; !reflect.DeepEqual(so, muon) {
		t.Errorf("sold_components = %v, cần %v", so, muon)
	}
	don := map[string]int64{}
	var tong int64
	for _, k := range got.ByChannel {
		don[k.GroupCode] = k.OrderCount
		tong += k.OrderCount
	}
	if muon := map[string]int64{"table_session": 1, "delivery": 2, "pickup": 1, "phone_preorder": 0}; !reflect.DeepEqual(don, muon) || tong != got.OrderCount {
		t.Errorf("đơn mỗi kênh = %v (tổng %d, order_count %d), cần %v", don, tong, got.OrderCount, muon)
	}
	suat := map[string]bool{}
	for _, m := range got.BestSellers.Items {
		suat[m.Name] = m.IsPortion
	}
	if muon := map[string]bool{"tq309-a bánh": false, "tq309-b trứng": true, "tq309-c giò": true,
		"tq309-d giò rời": false, "tq309-e trứng rời": false, "tq309-f canh": false}; !reflect.DeepEqual(suat, muon) {
		t.Errorf("cờ suất = %v, cần %v", suat, muon)
	}
	if len(got.BestSellers.Combos) != 1 || got.BestSellers.Combos[0].Quantity != 2 {
		t.Errorf("combo: %+v", got.BestSellers.Combos)
	}
	rong, err := repo.docKhoang(context.Background(), "2186-09-01", "2186-09-02")
	if err != nil || rong.SoldComponents == nil || len(rong.SoldComponents) != 0 {
		t.Errorf("kỳ không bán: sold_components phải là mảng rỗng: %+v, %v", rong.SoldComponents, err)
	}
}
