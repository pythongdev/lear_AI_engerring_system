package tongquan

import (
	"fmt"
	"testing"
)

// DKL-02 · ADR-157: số lượt trước một đơn web, mốc là created_at của chính đơn ấy. Cùng fixture với
// TestI004_TheoDoiLuotTruocChiDemDonDaDuyetConViec (theo_doi.sql): trước mốc now() chỉ có đơn bàn B1 (-5s) và
// đơn đến lấy P1 (-10s) còn chờ món; P2 huỷ, P3 xong, P4 đã ra hết, P5 thuộc ngày bán trước.
// Test thêm P6 (đã duyệt, -2s, còn việc pending) và P7 (chờ xác nhận, -3s).
func TestI004_LuotTruocDonWebDemDonDaDuyetConViecTruocDon(t *testing.T) {
	c := theoDoiDung(t)
	if _, err := c.tx.Exec(c.ctx, `SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE o bigint; lc bigint; ib bigint; mb bigint; thit bigint;
BEGIN
 SELECT id INTO STRICT mb FROM menu_component WHERE name='test-t225-banh';
 SELECT id INTO STRICT ib FROM menu_item WHERE name='test-t225-mon-banh';
 SELECT id INTO STRICT thit FROM menu_option WHERE name='test-t225-thit';
 INSERT INTO sales_order(channel_code,handover_code,status,customer_phone,customer_needed_at,submission_code,created_at)
 VALUES ('pickup','shop_pickup','in_progress','0900000006',now()+interval '1 hour',gen_random_uuid()::text,now()-interval '2 seconds') RETURNING id INTO o;
 lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',1,true,5000,ARRAY[thit]);
 PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,1,1,'pending');
 INSERT INTO sales_order(channel_code,handover_code,status,customer_phone,customer_needed_at,submission_code,created_at)
 VALUES ('pickup','shop_pickup','pending_confirmation','0900000007',now()+interval '1 hour',gen_random_uuid()::text,now()-interval '3 seconds');
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`); err != nil {
		t.Fatal(err)
	}
	cases := []struct {
		phone string
		muon  *int64
		vi    string
	}{
		// VDB-07 (ADR-188 điểm 3): đơn gốc của bàn B tạo now(), sau P6, nhưng khách B tới -5s nên vẫn đứng trước P6.
		{"0900000006", so(3), "hai đơn của bàn B (khách tới -5s) và đơn đến lấy P1 -10s; P7 chưa duyệt không tính"},
		{"0900000001", so(0), "không đơn nào còn chờ món trước P1 trong ngày bán"},
		{"0900000002", nil, "đơn đã huỷ không có lượt"},
		{"0900000003", nil, "đơn đã xong không có lượt"},
		{"0900000004", nil, "đơn đã ra hết việc không còn chờ"},
		{"0900000005", nil, "đơn của ngày bán trước"},
		{"0900000007", nil, "đơn chưa được quán nhận"},
	}
	for _, ca := range cases {
		var id int64
		if err := c.tx.QueryRow(c.ctx, `SELECT id FROM sales_order WHERE customer_phone=$1`, ca.phone).Scan(&id); err != nil {
			t.Fatal(err)
		}
		got, err := luotTruocDon(c.ctx, c.tx, c.ngay, id)
		if err != nil {
			t.Fatalf("%s: %v", ca.phone, err)
		}
		if fmt.Sprint(deref(got)) != fmt.Sprint(deref(ca.muon)) {
			t.Fatalf("%s: orders_ahead muốn %v (%s); có %v", ca.phone, deref(ca.muon), ca.vi, deref(got))
		}
	}
}

func so(n int64) *int64 { return &n }

func deref(p *int64) any {
	if p == nil {
		return "null"
	}
	return *p
}
