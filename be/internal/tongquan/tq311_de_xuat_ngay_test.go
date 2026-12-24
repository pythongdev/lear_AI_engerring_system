// TQ3-11: bảy luật đề xuất theo ngày N1–N7 (ADR-175 điểm 6). Claude viết trước code.
package tongquan

import (
	"context"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
	"github.com/jackc/pgx/v5"
)

func gio311(hhmmss string) time.Time {
	t, err := time.Parse("2006-01-02 15:04:05Z07", "2189-06-10 "+hhmmss+"+07")
	if err != nil {
		panic(err)
	}
	return t.UTC() // mốc UTC: luật phải tự quy giờ Việt Nam
}

// ma chạy luật và trả mã theo thứ tự.
func ma311(vao vaoDeXuatNgay) []string {
	out := []string{}
	for _, d := range deXuatNgay(vao) {
		out = append(out, d.RuleCode)
	}
	return out
}

func TestQC14_DeXuatNgayTungLuatVaRanhGioi(t *testing.T) {
	so32 := func(n int32) *int32 { return &n }
	chu := func(s string) *string { return &s }
	// Thường: 4 ngày tính; trước 08:30 tổng 40 (10 mỗi ngày); cả ngày tổng 80 (20 mỗi ngày).
	nhip := func(sang, ca int64) nhipNgay {
		return nhipNgay{DaysCounted: 4, UsualEarly: 40, UsualAll: 80, DayEarly: sang, DayAll: ca}
	}
	for _, tc := range []struct {
		ten  string
		vao  vaoDeXuatNgay
		muon []string
	}{
		{"không có gì", vaoDeXuatNgay{}, nil},
		{"N1 bật", vaoDeXuatNgay{Nghi: []NguoiNghi{{1, "Hoa"}}}, []string{"N1"}},
		{"N2 bật", vaoDeXuatNgay{Khai: so32(3), ToiThieu: so32(4)}, []string{"N2"}},
		{"N2 vừa đủ", vaoDeXuatNgay{Khai: so32(4), ToiThieu: so32(4)}, nil},
		{"N2 chưa khai", vaoDeXuatNgay{ToiThieu: so32(4)}, nil},
		{"N2 chưa đặt số", vaoDeXuatNgay{Khai: so32(1)}, nil},
		{"N3 từ 11:00", vaoDeXuatNgay{Luc: gio311("11:00:00"), ChuaDoiSoat: []string{"2189-06-02"}}, []string{"N3"}},
		{"N3 trước 11:00", vaoDeXuatNgay{Luc: gio311("10:59:59"), ChuaDoiSoat: []string{"2189-06-02"}}, nil},
		{"N4 đúng 30 phút trước vắng", vaoDeXuatNgay{Luc: gio311("08:30:00"), DonGiao: 2, VangTu: chu("09:00")}, []string{"N4"}},
		{"N4 sớm một giây", vaoDeXuatNgay{Luc: gio311("08:29:59"), DonGiao: 2, VangTu: chu("09:00")}, nil},
		{"N4 hết giờ bán", vaoDeXuatNgay{Luc: gio311("11:00:00"), DonGiao: 2, VangTu: chu("09:00")}, nil},
		{"N4 không đơn giao", vaoDeXuatNgay{Luc: gio311("09:30:00"), VangTu: chu("09:00")}, nil},
		{"N4 không có giờ vắng", vaoDeXuatNgay{Luc: gio311("09:30:00"), DonGiao: 2}, nil},
		{"N6 đúng 70%", vaoDeXuatNgay{Luc: gio311("08:30:00"), Nhip: nhip(7, 7)}, []string{"N6"}},
		{"N6 trên 70%", vaoDeXuatNgay{Luc: gio311("08:30:00"), Nhip: nhip(8, 8)}, nil},
		{"N6 trước 08:30", vaoDeXuatNgay{Luc: gio311("08:29:59"), Nhip: nhip(1, 1)}, nil},
		{"N6 không ngày mẫu", vaoDeXuatNgay{Luc: gio311("09:00:00")}, nil},
		{"N6 mức thường trước 08:30 là 0", vaoDeXuatNgay{Luc: gio311("09:00:00"), Nhip: nhipNgay{DaysCounted: 4, UsualAll: 80}}, nil},
		{"N5 đúng 80%", vaoDeXuatNgay{Luc: gio311("11:00:00"), Nhip: nhip(0, 16)}, []string{"N5"}},
		{"N5 trên 80%", vaoDeXuatNgay{Luc: gio311("11:00:00"), Nhip: nhip(0, 17)}, nil},
		{"N5 trước 11:00", vaoDeXuatNgay{Luc: gio311("10:59:59"), Nhip: nhip(10, 11)}, nil},
		{"N5 không ngày mẫu", vaoDeXuatNgay{Luc: gio311("12:00:00")}, nil},
		{"N7 đúng 10 phút", vaoDeXuatNgay{Luc: gio311("08:10:00"), Ban: []BanCho{{TableSessionID: 1, tu: gio311("08:00:00")}}}, []string{"N7"}},
		{"N7 9 phút 59", vaoDeXuatNgay{Luc: gio311("08:09:59"), Ban: []BanCho{{TableSessionID: 1, tu: gio311("08:00:00")}}}, nil},
		{"N7 sau giờ bán, còn phiên mở", vaoDeXuatNgay{Luc: gio311("11:30:00"), Ban: []BanCho{{TableSessionID: 1, tu: gio311("10:50:00")}}}, []string{"N7"}},
	} {
		if tc.vao.Luc.IsZero() {
			tc.vao.Luc = gio311("08:00:00")
		}
		if tc.muon == nil {
			tc.muon = []string{}
		}
		if got := ma311(tc.vao); !reflect.DeepEqual(got, tc.muon) {
			t.Errorf("%s: %v, cần %v", tc.ten, got, tc.muon)
		}
	}

	// Cùng bật thì theo thứ tự bảng: đang bán N7 N4 N6 N2 N1; hết giờ N7 N5 N2 N1 N3.
	day := vaoDeXuatNgay{Luc: gio311("09:00:00"), Nghi: []NguoiNghi{{7, "Hoa"}, {9, "Mai"}}, Khai: so32(2), ToiThieu: so32(4),
		ChuaDoiSoat: []string{"2189-06-01", "2189-06-05"}, DonGiao: 3, VangTu: chu("09:00"), Nhip: nhipNgay{DaysCounted: 3, UsualEarly: 40, UsualAll: 80, DayEarly: 2, DayAll: 5},
		Ban: []BanCho{{TableSessionID: 5, TableLabels: []string{"4", "5"}, tu: gio311("08:35:30")}, {TableSessionID: 6, TableLabels: []string{"2"}, tu: gio311("08:50:00")},
			{TableSessionID: 8, TableLabels: []string{"9"}, tu: gio311("08:55:00")}}}
	if got := ma311(day); !reflect.DeepEqual(got, []string{"N7", "N4", "N6", "N2", "N1"}) {
		t.Fatalf("thứ tự lúc đang bán: %v", got)
	}
	ds := deXuatNgay(day)
	if b := ds[0].Params.Tables; len(b) != 2 || b[0].TableSessionID != 5 || b[0].WaitingMinutes != 24 || b[1].WaitingMinutes != 10 {
		t.Errorf("N7 bàn đợi lâu nhất trước, bỏ bàn mới 5 phút: %+v", b)
	}
	if p := ds[1].Params; *p.OrderCount != 3 || *p.QuietFrom != "09:00" {
		t.Errorf("N4: %+v", p)
	}
	if p := ds[2].Params; *p.OrderCount != 2 || *p.UsualOrders != "13.3" {
		t.Errorf("N6: %+v", p)
	}
	if p := ds[3].Params; *p.WorkerCount != 2 || *p.MinimumWorkers != 4 {
		t.Errorf("N2: %+v", p)
	}
	if p := ds[4].Params; !reflect.DeepEqual(p.People, []NguoiNghi{{7, "Hoa"}, {9, "Mai"}}) {
		t.Errorf("N1: %+v", p)
	}
	for _, d := range ds[:4] {
		if d.Params.People == nil || len(d.Params.People) != 0 {
			t.Errorf("chỉ N1 mang tên người: %+v", d)
		}
	}
	day.Luc = gio311("11:00:00")
	if got := ma311(day); !reflect.DeepEqual(got, []string{"N7", "N5", "N2", "N1", "N3"}) {
		t.Fatalf("thứ tự lúc hết giờ: %v", got)
	}
	ds = deXuatNgay(day)
	if p := ds[1].Params; *p.OrderCount != 5 || *p.UsualOrders != "26.7" {
		t.Errorf("N5: %+v", p)
	}
	if p := ds[4].Params; !reflect.DeepEqual(p.Dates, day.ChuaDoiSoat) {
		t.Errorf("N3: %+v", p)
	}
}

// Nguồn N1, N4, N7 trên PostgreSQL thật, trong giao dịch bỏ đi.
func TestQC14_DeXuatNgayNguonBanDonGiaoBaoNghi(t *testing.T) {
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(ctx)
	tx, err := conn.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	if _, err = tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),set_config('TimeZone',$1,true)`, testhelper.ShopTZ(t)); err != nil {
		t.Fatal(err)
	}
	repo := newRepository(tx)
	donTruoc, err := repo.donGiaoChuaDi(ctx, "2189-06-10")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = tx.Exec(ctx, `
SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_viec(o bigint, mi bigint, mc bigint, tt text[]) RETURNS void LANGUAGE plpgsql AS $$
DECLARE l bigint; c bigint; j bigint; b bigint; k integer;
BEGIN
 INSERT INTO order_line(sales_order_id,quantity,menu_item_id,item_name,unit_price_vnd,component_count)
 VALUES(o,1,mi,'tq311',100,1) RETURNING id INTO l;
 INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
 VALUES(l,1,1,mc,'tq311',array_length(tt,1),false,100) RETURNING id INTO c;
 INSERT INTO production_batch DEFAULT VALUES RETURNING id INTO b;
 FOR k IN 1..array_length(tt,1) LOOP
  INSERT INTO station_job(sales_order_id,order_line_id,order_line_component_id,station_code,line_quantity,component_quantity,position,status)
  VALUES(o,l,c,'trang_banh',1,array_length(tt,1),k,tt[k]) RETURNING id INTO j;
  IF tt[k] <> 'pending' THEN
   INSERT INTO production_batch_item(production_batch_id,made_for_station_job_id,station_job_id) VALUES(b,j,j);
  END IF;
 END LOOP;
END $$;
CREATE FUNCTION pg_temp.t_phien(nhan text[]) RETURNS bigint LANGUAGE plpgsql AS $$
DECLARE s bigint; t bigint; n text;
BEGIN
 INSERT INTO table_session(status) VALUES('serving') RETURNING id INTO s;
 FOREACH n IN ARRAY nhan LOOP
  INSERT INTO dining_table(label) VALUES(n) RETURNING id INTO t;
  INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed) VALUES(s,t,false);
 END LOOP;
 RETURN s;
END $$;
CREATE FUNCTION pg_temp.t_don(s bigint, tt text, luc text) RETURNS bigint LANGUAGE sql AS $$
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 SELECT 'staff_pos',tt,s,min(dining_table_id),gen_random_uuid()::text,('2189-06-10 '||luc||'+07')::timestamptz
 FROM table_session_member WHERE table_session_id = s RETURNING id $$;
CREATE FUNCTION pg_temp.t_giao(tt text, can text, kenh text DEFAULT 'delivery') RETURNS void LANGUAGE sql AS $$
 INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,delivery_address,customer_needed_at,submission_code,created_at)
 VALUES(kenh,tt,CASE WHEN kenh='pickup' THEN 'shop_pickup' ELSE 'door_delivery' END,'0900000000','test-address',can::timestamptz,gen_random_uuid()::text,'2189-06-09 08:00+07') $$;
DO $$
DECLARE chu bigint; a bigint; b bigint; mc bigint; mi bigint; s bigint; o bigint;
BEGIN
 INSERT INTO person(display_name,is_owner) VALUES('test-tq311 chủ',true) RETURNING id INTO chu;
 PERFORM set_config('shop.actor_person_id',chu::text,true), set_config('shop.revision_reason','test-tq311',true);
 INSERT INTO person(display_name) VALUES('test-tq311 Hoa') RETURNING id INTO a;
 INSERT INTO person(display_name) VALUES('test-tq311 Mai') RETURNING id INTO b;
 INSERT INTO leave_notice(person_id,leave_date,submission_code) VALUES(a,'2189-06-11','tq311-1'),(b,'2189-06-12','tq311-2');
 INSERT INTO leave_notice(person_id,leave_date,submission_code) VALUES(b,'2189-06-11','tq311-3');
 UPDATE leave_notice SET cancelled_at=now(), cancelled_by_person_id=chu WHERE submission_code='tq311-3';
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('test-tq311',100,false) RETURNING id INTO mc;
 INSERT INTO menu_component_station(menu_component_id,station_code) VALUES(mc,'trang_banh');
 INSERT INTO menu_item(name) VALUES('test-tq311') RETURNING id INTO mi;
 INSERT INTO menu_item_component(menu_item_id,menu_component_id,quantity) VALUES(mi,mc,1);
 -- Bàn ghép: đơn đầu 08:00 đã ra đủ, gọi thêm 08:20 còn thiếu một (đã làm, chưa đem ra) ⇒ đợi từ 08:20.
 s:=pg_temp.t_phien(ARRAY['tq311-A1','tq311-A2']);
 o:=pg_temp.t_don(s,'in_progress','08:00'); PERFORM pg_temp.t_viec(o,mi,mc,ARRAY['served','served']);
 o:=pg_temp.t_don(s,'in_progress','08:20'); PERFORM pg_temp.t_viec(o,mi,mc,ARRAY['served','made']);
 o:=pg_temp.t_don(s,'in_progress','08:25'); PERFORM pg_temp.t_viec(o,mi,mc,ARRAY['pending']);
 -- Hai đơn đều thiếu ⇒ đợi từ đơn cũ hơn 08:10.
 s:=pg_temp.t_phien(ARRAY['tq311-B']);
 o:=pg_temp.t_don(s,'confirmed','08:10'); PERFORM pg_temp.t_viec(o,mi,mc,ARRAY['pending']);
 o:=pg_temp.t_don(s,'in_progress','08:30'); PERFORM pg_temp.t_viec(o,mi,mc,ARRAY['pending']);
 -- Đủ món, đơn chưa duyệt, đơn huỷ: không phải bàn đợi.
 s:=pg_temp.t_phien(ARRAY['tq311-C']);
 o:=pg_temp.t_don(s,'in_progress','07:00'); PERFORM pg_temp.t_viec(o,mi,mc,ARRAY['served']);
 o:=pg_temp.t_don(s,'new','07:10');
 o:=pg_temp.t_don(s,'cancelled','07:20');
 -- Đơn giao: hai đơn đã nhận chưa đi (hẹn hôm nay, hẹn hôm qua còn sót); không đếm đang giao, xong, chờ duyệt, huỷ, hẹn mai, đến lấy.
 PERFORM pg_temp.t_giao('confirmed','2189-06-10 09:30+07'), pg_temp.t_giao('in_progress','2189-06-09 10:00+07'),
  pg_temp.t_giao('delivering','2189-06-10 09:30+07'), pg_temp.t_giao('completed','2189-06-10 09:30+07'),
  pg_temp.t_giao('pending_confirmation','2189-06-10 09:30+07'), pg_temp.t_giao('cancelled','2189-06-10 09:30+07'),
  pg_temp.t_giao('confirmed','2189-06-11 00:00+07'), pg_temp.t_giao('confirmed','2189-06-10 09:30+07','pickup');
END $$;`); err != nil {
		t.Fatal(err)
	}
	ban, err := repo.banCho(ctx)
	if err != nil {
		t.Fatal(err)
	}
	var nhan [][]string
	var tu []string
	for _, b := range ban {
		if b.tu.Year() == 2189 {
			nhan, tu = append(nhan, b.TableLabels), append(tu, b.tu.UTC().Format("15:04"))
		}
	}
	if !reflect.DeepEqual(nhan, [][]string{{"tq311-B"}, {"tq311-A1", "tq311-A2"}}) || !reflect.DeepEqual(tu, []string{"01:10", "01:20"}) {
		t.Errorf("bàn đợi: %v từ %v (giờ UTC)", nhan, tu)
	}
	nghi, err := repo.baoNghi(ctx, "2189-06-11")
	if err != nil || len(nghi) != 1 || nghi[0].DisplayName != "test-tq311 Hoa" || nghi[0].PersonID <= 0 {
		t.Errorf("báo nghỉ ngày mai, bỏ báo nghỉ đã huỷ và ngày khác: %+v, %v", nghi, err)
	}
	if n, err := repo.donGiaoChuaDi(ctx, "2189-06-10"); err != nil || n-donTruoc != 2 {
		t.Errorf("đơn giao chưa đi = %d, cần 2 (%v)", n-donTruoc, err)
	}
}
