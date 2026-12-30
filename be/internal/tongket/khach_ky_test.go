package tongket

// TKY-08 — sáu nhóm khách cộng lại bằng số cả kỳ, người quay lại gộp theo số đã chuẩn hoá và tài khoản, nhu cầu, sao; và số máy, tên, mã khách không ra
// khỏi cửa. Dữ liệu 1994, lùi lại sau ca.

import (
	"bytes"
	"context"
	"encoding/json"
	"log"
	"os"
	"reflect"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
	"github.com/jackc/pgx/v5"
)

func TestI014_MoiHoaDonVaoDungMotNhomKhach(t *testing.T) {
	for _, c := range []struct {
		loai string
		giao bool
		thu  int32
		gio  int32
		suat int64
		muon string
	}{
		{loaiPhienBan, false, 1, 13, 2, NhomAnNhanh}, {loaiPhienBan, false, 5, 15, 0, NhomAnNhanh},
		{loaiPhienBan, false, 1, 12, 2, NhomBanKhac}, {loaiPhienBan, false, 1, 16, 2, NhomBanKhac}, {loaiPhienBan, false, 1, 13, 3, NhomBanKhac},
		{loaiPhienBan, false, 6, 13, 2, NhomBanKhac}, {loaiPhienBan, false, 6, 17, 3, NhomBanDong}, {loaiPhienBan, false, 7, 13, 9, NhomBanDong},
		{loaiPhienBan, false, 5, 17, 9, NhomBanKhac}, {loaiPhienBan, false, 1, -1, 0, NhomBanKhac},
		{loaiGiao, true, 7, 15, 9, NhomGiao}, {"pickup", false, 1, 13, 9, NhomGheLay},
		{loaiGoiTruoc, true, 1, 30, 3, NhomDatNhieu}, {loaiGoiTruoc, true, 1, 30, 2, NhomGiao}, {loaiGoiTruoc, false, 1, 30, 2, NhomGheLay},
	} {
		if x := nhomCua(dongKhach{loai: c.loai, giao: c.giao, thu: c.thu, nuaGio: c.gio, suat: c.suat}); x != c.muon {
			t.Errorf("%+v: ra %s", c, x)
		}
	}
	if gioNua(nuaGioAnNhanh) != "06:30" || gioNua(nuaGioHetAn) != "08:00" || gioNua(nuaGioHenTu) != "07:00" || gioNua(nuaGioHenDen) != "09:00" {
		t.Fatal("mốc giờ của luật và chữ đưa ra màn khác nhau")
	}
}

func TestI035_GopKhachTheoSoVaTaiKhoan(t *testing.T) {
	dau := "2026-01-01"
	d := DauKy{From: "2026-02-01", To: "2026-02-28", PreviousFrom: "2026-01-04", PreviousTo: "2026-01-31", PreviousComparable: true, FirstSaleDate: &dau}
	ds := []nguoiKhach{
		// Một người: ba cách viết số, và tài khoản mang cùng số đặt cho người nhận khác.
		{soMay: "0912 345 678", dau: "2026-01-02", don: 1, donTruoc: 2}, {soMay: "+84912345678", dau: "2026-02-03", don: 2}, {soMay: "0988777666", taiKhoan: 7, soTaiKhoan: "0912345678", dau: "2026-02-05", don: 1},
		// Người mới; tài khoản Gmail không có số là một người riêng, dù số trên đơn trùng.
		{soMay: "0933333333", dau: "2026-02-10", don: 1}, {soMay: "0933333333", taiKhoan: 8, dau: "2026-02-11", don: 1},
		// Tài khoản đã xoá và số viết sai không thành người.
		{soMay: "0944444444", taiKhoan: 9, daXoa: true, dau: "2026-01-05", don: 3, donTruoc: 1}, {soMay: "không có", dau: "2026-02-12", don: 1},
		// Khách kỳ trước không quay lại.
		{soMay: "0955555555", dau: "2026-01-20", donTruoc: 2},
	}
	out := demKhachQuayLai(ds, d)
	if out.People != 3 || out.Orders != 6 || *out.OrdersPerPerson != "2.0" || out.UnidentifiedOrders != 4 || so(out.NewPeople) != 2 || so(out.ReturningOrders) != 4 || so(out.ReturningPercent) != 67 || so(out.PreviousReturningPercent) != 50 {
		t.Fatalf("%+v mới %d cũ %d %d%% trước %d%%", out, so(out.NewPeople), so(out.ReturningOrders), so(out.ReturningPercent), so(out.PreviousReturningPercent))
	}
	// Kỳ đầu tiên máy có số: chưa biết ai là khách cũ, không phải ai cũng mới.
	d.FirstSaleDate = &d.From
	if out = demKhachQuayLai(ds, d); out.NewPeople != nil || out.ReturningPercent != nil || out.PreviousReturningPercent != nil || out.People != 3 {
		t.Fatalf("kỳ đầu: %+v", out)
	}
	if out = demKhachQuayLai(nil, d); out.OrdersPerPerson != nil || out.People != 0 {
		t.Fatalf("không ai đặt: %+v", out)
	}
}

func TestI014_SaoBanPhaiDoi(t *testing.T) {
	ds := []saoCuaBan{{1, 3, 600, false}, {1, 4, 600, true}, {2, 4, 900, false}, {3, 4, 601, false}, {4, 5, 599, false}, {5, 5, 0, false}, {6, 1, -1, true}, {7, 1, 180, true}}
	out := gomSao(ds)
	if out.Count != 8 || out.Tables != 7 || *out.Average != "3.4" || out.WaitMinutes != 10 || out.LongWait.Tables != 3 || *out.LongWait.Average != "3.8" || out.ShortWait.Tables != 2 || out.ShortWait.Average != nil {
		t.Fatalf("%+v", out)
	}
	if !reflect.DeepEqual(out.ByStars, []MotMucSao{{5, 2}, {4, 3}, {3, 1}, {2, 0}, {1, 2}}) {
		t.Fatalf("phân bố: %+v", out.ByStars)
	}
}

const khachKyFixture = `
SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_suat(o bigint, c text, q integer) RETURNS void LANGUAGE plpgsql AS $$
DECLARE cb bigint; m bigint; cha bigint; l bigint;
BEGIN
 SELECT id INTO STRICT cb FROM menu_combo WHERE name = 'tky08 '||c; SELECT menu_item_id INTO m FROM menu_combo_item WHERE menu_combo_id = cb;
 INSERT INTO order_line(sales_order_id,menu_combo_id,quantity,item_name,unit_price_vnd) VALUES(o,cb,q,'tên cũ',100) RETURNING id INTO cha;
 INSERT INTO order_line(sales_order_id,menu_item_id,quantity,item_name,unit_price_vnd,component_count,parent_order_line_id) VALUES(o,m,q,'tên cũ',100,1,cha) RETURNING id INTO l;
 INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd) SELECT l,1,1,id,'tên cũ',1,true,100 FROM menu_component WHERE name = 'tky08 bánh';
 INSERT INTO order_line_option(order_line_id,menu_option_id,option_group_name,option_name,surcharge_vnd) SELECT l,x.id,'tên cũ','tên cũ',0 FROM menu_option x WHERE x.name = 'tky08 '||CASE WHEN c = 'giò' THEN 'thịt' ELSE 'chay' END;
END $$;
CREATE FUNCTION pg_temp.t_le(kenh text, luc timestamp, tien bigint, c text, q integer, so text, tk bigint DEFAULT NULL) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE o bigint; b bigint;
BEGIN
 INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,customer_name,delivery_address,customer_needed_at,submission_code,created_at,customer_account_id)
 VALUES(kenh,'completed',CASE kenh WHEN 'delivery' THEN 'door_delivery' ELSE 'shop_pickup' END,so,'tky08 tên khách','địa chỉ',luc,gen_random_uuid()::text,luc,tk) RETURNING id INTO o;
 PERFORM pg_temp.t_suat(o,c,q);
 INSERT INTO bill(sales_order_id,due_vnd,cash_vnd,booked_at,sale_date) VALUES(o,tien,tien,luc,luc::date) RETURNING id INTO b;
 RETURN b;
END $$;
CREATE FUNCTION pg_temp.t_ban(luc timestamp, tien bigint, c text, q integer, lan2 integer DEFAULT 0) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE s bigint; o bigint; b bigint;
BEGIN
 INSERT INTO table_session(status,created_at) VALUES('closed',luc) RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed) SELECT s,id,true FROM dining_table WHERE label = 'tky08 bàn';
 FOR i IN 1..CASE WHEN lan2 > 0 THEN 2 ELSE 1 END LOOP
  INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at) SELECT 'staff_pos','completed',s,id,gen_random_uuid()::text,luc+(i-1)*interval '40 min' FROM dining_table WHERE label = 'tky08 bàn' RETURNING id INTO o;
  PERFORM pg_temp.t_suat(o,c,CASE i WHEN 1 THEN q ELSE lan2 END);
 END LOOP;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,tien,tien,luc::date,luc+interval '1 hour') RETURNING id INTO b;
 RETURN b;
END $$;
DO $$
DECLARE g bigint; m bigint; a bigint; xoa bigint; b bigint; o bigint;
BEGIN
 INSERT INTO dining_table(label) VALUES('tky08 bàn');
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tky08 bánh',1,true);
 INSERT INTO option_group(name,chooses_filling) VALUES('tky08 Nhân',true) RETURNING id INTO g;
 INSERT INTO menu_option(option_group_id,name,surcharge_vnd) VALUES(g,'tky08 thịt',0),(g,'tky08 chay',0);
 INSERT INTO menu_item(name) VALUES('tky08 món') RETURNING id INTO m;
 INSERT INTO menu_combo(name,price_vnd) VALUES('tky08 giò',100),('tky08 trứng',100);
 INSERT INTO menu_combo_item(menu_combo_id,menu_item_id,quantity) SELECT id,m,1 FROM menu_combo WHERE name LIKE 'tky08 %';
 INSERT INTO customer_account(phone,display_name) VALUES('0912345678','tky08 tên khách') RETURNING id INTO a;
 INSERT INTO customer_account(phone,display_name) VALUES('0944444444','tky08 tên khách') RETURNING id INTO xoa;
 -- Kỳ trước: người 0912… đặt một lần, và một hoá đơn bàn sẽ hoàn trong kỳ này.
 PERFORM pg_temp.t_le('pickup','1994-03-07 07:10',5000,'giò',1,'0912.345.678');
 b := pg_temp.t_ban('1994-03-08 07:00',9000,'giò',1);
 INSERT INTO refund(bill_id,amount_vnd,method_code,source_method_code,reason,booked_at,sale_date) VALUES(b,1500,'cash','cash','thử','1994-03-15T09:00+07','1994-03-15');
 -- Kỳ này, thứ Hai 14/3 tới Chủ nhật 20/3.
 PERFORM pg_temp.t_ban('1994-03-14 06:30',3000,'giò',2), pg_temp.t_ban('1994-03-14 07:30',4000,'trứng',1), pg_temp.t_ban('1994-03-14 07:30',8000,'trứng',2,1);
 PERFORM pg_temp.t_ban('1994-03-19 08:30',20000,'trứng',4);
 PERFORM pg_temp.t_le('delivery','1994-03-15 06:59',7000,'giò',1,'+84 912 345 678'), pg_temp.t_le('delivery','1994-03-15 08:59',7000,'giò',1,'0988777666',a);
 PERFORM pg_temp.t_le('pickup','1994-03-16 07:00',6000,'giò',5,'0944444444',xoa), pg_temp.t_le('phone_preorder','1994-03-16 15:00',30000,'giò',9,'0933333333');
 PERFORM set_config('shop.revision_reason','thử',true);
 -- Bàn 3.000 có thêm một đơn chín suất đã huỷ: không vào số suất, không vào lựa chọn.
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at) SELECT 'staff_pos','completed',b2.table_session_id,k.dining_table_id,gen_random_uuid()::text,'1994-03-14T06:40+07' FROM bill b2 JOIN table_session_member k ON k.table_session_id = b2.table_session_id WHERE b2.due_vnd = 3000 AND b2.sale_date = '1994-03-14' RETURNING id INTO o;
 PERFORM pg_temp.t_suat(o,'giò',9);
 UPDATE sales_order SET status = 'cancelled' WHERE id = o;
 UPDATE customer_account SET deleted_at=now(),deleted_phone=phone,phone=NULL WHERE id=xoa;
END $$;`

func TestI035_KhachKyBangSoCaKyVaKhongLoKhach(t *testing.T) {
	var nhatKy bytes.Buffer
	log.SetOutput(&nhatKy)
	defer log.SetOutput(os.Stderr)
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, khachKyFixture)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	out, err := docKhachKy(ctx, tx, time.Date(1994, 3, 20, 12, 0, 0, 0, loc).UTC(), "week", "1994-03-20")
	if err != nil {
		t.Fatal(err)
	}
	ky := readSummaryKhoang(t, tx, "1994-03-14", "1994-03-20")
	theo, don, tien, pt := map[string]NhomKhach{}, int64(0), int64(0), int64(0)
	for _, g := range out.Groups {
		theo[g.Code], don, tien, pt = g, don+g.OrderCount, tien+g.TotalVnd, pt+g.OrderPercent
	}
	if len(theo) != 6 || don != ky.OrderCount || tien != ky.Revenue.TotalVnd || don != 8 || tien != 83500 || pt != 100 {
		t.Fatalf("nhóm cộng %d đơn %d đồng %d%%, cả kỳ %d đơn %d đồng: %+v", don, tien, pt, ky.OrderCount, ky.Revenue.TotalVnd, out.Groups)
	}
	// Bàn 14/3 gọi hai lần, 2 rồi 1 suất: ba suất là không còn ăn nhanh. Khoản hoàn của kỳ trước trừ vào đúng nhóm của hoá đơn gốc.
	for ma, muon := range map[string][2]int64{NhomAnNhanh: {2, 5500}, NhomBanKhac: {1, 8000}, NhomBanDong: {1, 20000}, NhomGiao: {2, 14000}, NhomGheLay: {1, 6000}, NhomDatNhieu: {1, 30000}} {
		if g := theo[ma]; g.OrderCount != muon[0] || g.TotalVnd != muon[1] {
			t.Errorf("%s: %+v", ma, g)
		}
	}
	if g := theo[NhomAnNhanh]; *g.PortionsPerOrder != "1.5" || *g.TopCombo != "tky08 giò" || so(g.PerOrderVnd) != 2750 || *g.PeakFrom != "06:30" || theo[NhomDatNhieu].PeakFrom != nil {
		t.Fatalf("ăn nhanh: %+v", g)
	}
	r := out.Returning
	if r.People != 2 || r.Orders != 3 || r.UnidentifiedOrders != 1 || so(r.NewPeople) != 1 || so(r.ReturningOrders) != 2 || so(r.ReturningPercent) != 67 || r.PreviousReturningPercent != nil {
		t.Fatalf("quay lại: %+v", r)
	}
	if n := out.Needs; n.LateDeliveryOrders != 1 || len(n.Choices) != 1 || n.Choices[0].Name != "tky08 Nhân" || n.Choices[0].Quantity != 26 || !reflect.DeepEqual(n.Choices[0].Options, []LuaChonKhach{{"tky08 thịt", 18, 69}, {"tky08 chay", 8, 31}}) {
		t.Fatalf("nhu cầu: %+v", n)
	}
	ra, err := json.Marshal(out)
	if err != nil {
		t.Fatal(err)
	}
	for _, lo := range []string{"912345678", "912.345.678", "944444444", "933333333", "988777666", "tên khách", "địa chỉ", "phone", "account", "customer_id"} {
		if strings.Contains(string(ra), lo) || strings.Contains(nhatKy.String(), lo) {
			t.Errorf("lộ %q ở phản hồi hay log", lo)
		}
	}
}

func readSummaryKhoang(t *testing.T, tx pgx.Tx, tu, den string) KySo {
	t.Helper()
	out, err := newRepository(tx).docKhoang(context.Background(), tu, den)
	if err != nil {
		t.Fatal(err)
	}
	return out
}

func TestI014_SaoDocDungBanVaVetDemRa(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, khachKyFixture)
	// Bàn gọi hai lần: lần đầu đợi 4 phút, lần sau 12 phút, nên lần đợi lâu nhất là 720 giây dù từ lần gọi đầu là 52 phút. Bàn kia không có vết.
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE s bigint; o bigint; j bigint; luc timestamptz; i integer := 0; anh jsonb;
BEGIN
 SELECT table_session_id INTO STRICT s FROM bill WHERE due_vnd = 8000 AND sale_date = '1994-03-14';
 FOR o, luc IN SELECT id, created_at FROM sales_order WHERE table_session_id = s ORDER BY created_at LOOP
  i := i + 1;
  INSERT INTO station_job(sales_order_id,station_code,position,created_at) VALUES(o,'quay',1,luc) RETURNING id INTO j;
  anh := jsonb_build_object('id',j,'status','made');
  FOR k IN 1..2 LOOP
   INSERT INTO record_revision(target_table_code,target_row,before_image,after_image,reason,person_id,created_at)
   VALUES('station_job',j,anh,anh||'{"status":"served"}','thử',current_setting('shop.actor_person_id')::bigint,luc+CASE WHEN i=1 THEN interval '2 min' ELSE interval '6 min' END*k);
  END LOOP;
 END LOOP;
 INSERT INTO table_session_rating(table_session_id,device_key,stars) VALUES(s,'00000000-0000-0000-0000-00000000000a',4);
 INSERT INTO table_session_rating(table_session_id,device_key,stars) SELECT table_session_id,'00000000-0000-0000-0000-00000000000b',5 FROM bill WHERE due_vnd = 20000 AND sale_date = '1994-03-19';
 INSERT INTO table_session_rating(table_session_id,device_key,stars,replaced_at) VALUES(s,'00000000-0000-0000-0000-00000000000c',1,now());
 INSERT INTO table_session_rating(table_session_id,device_key,stars,hidden_at,hidden_by_person_id,hidden_reason) VALUES(s,'00000000-0000-0000-0000-00000000000d',1,now(),current_setting('shop.actor_person_id')::bigint,'thử');
END $$;`)
	ds, err := newRepository(tx).docKhachSao(ctx, "1994-03-14", "1994-03-20")
	if err != nil || len(ds) != 2 || ds[0].sao != 4 || ds[0].giayDoi != 720 || ds[1].sao != 5 || ds[1].giayDoi != -1 {
		t.Fatalf("%+v %v", ds, err)
	}
}
