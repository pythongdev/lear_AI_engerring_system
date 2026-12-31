package tongket

// TKY-11 — bảy điều kiện, mỗi điều ở cả ba giá trị; ngày còn điều chưa ghi không là trơn tru cũng không là vướng; phút chờ không bị đơn huỷ hay bàn chưa ra
// món kéo lệch; đọc đúng sổ. Dữ liệu 1994, lùi lại sau ca.

import (
	"context"
	"encoding/json"
	"reflect"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

func lauBan(n int, giay int64, thieu bool) (out []donDoi) {
	for i := range n {
		out = append(out, donDoi{phien: int64(i + 1), giayDuyet: gioDongTu, giayDoi: giay, thieuVet: thieu})
	}
	return out
}

// moiManDeuCo bỏ danh sách việc chưa có màn ghi trong một ca, như khi P4-08 và P4-11 đã dựng xong.
func moiManDeuCo(t *testing.T) {
	cu := chuaCoManGhi
	chuaCoManGhi = map[string]bool{}
	t.Cleanup(func() { chuaCoManGhi = cu })
}

func ngayDep() ngayVanHanh {
	return ngayVanHanh{ngay: "2026-01-05", canNguoi: 4, khaiNguoi: 4, daDem: true, daDoiSoat: true, don: lauBan(2, 300, false)}
}

func TestI021_BayDieuKienBaGiaTri(t *testing.T) {
	doi := func(sua func(*ngayVanHanh)) ngayVanHanh { x := ngayDep(); sua(&x); return x }
	for _, c := range []struct {
		ten, ma string
		x       ngayVanHanh
		muon    giaTri
	}{
		{"đủ người đúng ngưỡng", DkNguoi, ngayDep(), dat},
		{"thiếu một người", DkNguoi, doi(func(x *ngayVanHanh) { x.khaiNguoi = 3 }), vuong},
		{"quầy chưa khai", DkNguoi, doi(func(x *ngayVanHanh) { x.khaiNguoi = 0 }), chuaGhi},
		{"chưa đặt số tối thiểu", DkNguoi, doi(func(x *ngayVanHanh) { x.canNguoi = 0 }), chuaGhi},
		{"ba bàn đợi đúng 10 phút", DkDoi, doi(func(x *ngayVanHanh) { x.don = lauBan(3, 600, false) }), dat},
		{"bốn bàn đợi đúng 10 phút", DkDoi, doi(func(x *ngayVanHanh) { x.don = lauBan(4, 600, false) }), vuong},
		{"bốn bàn đợi thiếu một giây", DkDoi, doi(func(x *ngayVanHanh) { x.don = lauBan(4, 599, false) }), dat},
		{"bốn bàn không có vết", DkDoi, doi(func(x *ngayVanHanh) { x.don = lauBan(4, 0, true) }), chuaGhi},
		{"ba bàn không có vết: có đợi cả thì vẫn chưa quá ba", DkDoi, doi(func(x *ngayVanHanh) { x.don = lauBan(3, 0, true) }), dat},
		{"bốn bàn thiếu vết nhưng phần biết được đã quá mốc", DkDoi, doi(func(x *ngayVanHanh) { x.don = lauBan(4, 900, true) }), vuong},
		{"một bàn hai đơn cùng lâu là một bàn", DkDoi, doi(func(x *ngayVanHanh) { x.don = append(lauBan(3, 700, false), lauBan(3, 800, false)...) }), dat},
		{"có đơn huỷ", DkHuy, doi(func(x *ngayVanHanh) { x.huy = 1 }), vuong},
		{"không đơn huỷ, chưa màn nào huỷ được", DkHuy, ngayDep(), chuaGhi},
		{"có hoàn tiền", DkHoan, doi(func(x *ngayVanHanh) { x.hoan = 1 }), vuong},
		{"không hoàn, chưa màn nào hoàn được", DkHoan, ngayDep(), chuaGhi},
		{"có món làm sai", DkSai, doi(func(x *ngayVanHanh) { x.sai = 1 }), vuong},
		{"không món sai, quầy có chỗ ghi", DkSai, ngayDep(), dat},
		{"dừng nhận đơn một giây", DkDung, doi(func(x *ngayVanHanh) { x.giayDung = 1 }), vuong},
		{"không dừng, chưa màn nào dừng được", DkDung, ngayDep(), chuaGhi},
		{"đã đối soát", DkKet, ngayDep(), dat},
		{"đếm rồi chưa đối soát", DkKet, doi(func(x *ngayVanHanh) { x.daDoiSoat = false }), vuong},
		{"chưa đếm", DkKet, doi(func(x *ngayVanHanh) { x.daDem, x.daDoiSoat = false, false }), chuaGhi},
	} {
		if g := c.x.xet(c.ma); g != c.muon {
			t.Errorf("%s: ra %d, cần %d", c.ten, g, c.muon)
		}
	}
	// Có màn ghi rồi thì sổ trống nghĩa là không có.
	moiManDeuCo(t)
	for _, ma := range []string{DkHuy, DkHoan, DkSai, DkDung} {
		if ngayDep().xet(ma) != dat {
			t.Errorf("%s: có màn ghi mà sổ trống vẫn là chưa ghi", ma)
		}
	}
	// Món làm sai cũng nhận giá trị chưa ghi nếu có lúc màn ấy bị gỡ.
	chuaCoManGhi[DkSai] = true
	if ngayDep().xet(DkSai) != chuaGhi {
		t.Error("món làm sai không có giá trị chưa ghi")
	}
}

func TestI021_NgayTronTruVuongHayChuaDuSo(t *testing.T) {
	if ngayDep().xetNgay() != chuaGhi {
		t.Fatal("chưa màn nào ghi được huỷ, hoàn, dừng mà ngày đã là trơn tru")
	}
	if so := gomVanHanh([]ngayVanHanh{ngayDep()}); so.CancelledOrders != nil || so.Refunds != nil || so.PauseMinutes != nil {
		t.Fatalf("chưa ghi được mà trả 0: %+v", so)
	}
	moiManDeuCo(t)
	vuongHai, thieu := ngayDep(), ngayDep()
	vuongHai.ngay, vuongHai.sai, vuongHai.huy, vuongHai.giayDung = "2026-01-06", 2, 1, 61
	thieu.ngay, thieu.sai, thieu.khaiNguoi = "2026-01-07", 1, 0
	ds := []ngayVanHanh{ngayDep(), vuongHai, thieu}
	so := gomVanHanh(ds)
	if so.Days != 3 || so.SmoothDays != 1 || so.SnagDays != 1 || so.IncompleteDays != 1 || so.WrongMakes != 3 || *so.CancelledOrders != 1 || *so.Refunds != 0 || *so.PauseMinutes != 2 || so.ShortHandedDays != 0 {
		t.Fatalf("%+v", so)
	}
	theo := map[string]DieuKienKy{}
	for _, k := range gomDieuKien(ds) {
		if k.OkDays+k.SnagDays+k.UnrecordedDays != 3 {
			t.Errorf("%s: ba giá trị không cộng đủ số ngày: %+v", k.Code, k)
		}
		theo[k.Code] = k
	}
	if k := theo[DkSai]; len(theo) != 7 || k.SnagDays != 2 || !reflect.DeepEqual(k.SnagDates, []string{"2026-01-07", "2026-01-06"}) || theo[DkNguoi].UnrecordedDays != 1 {
		t.Fatalf("%+v", theo)
	}
	// Chỉ nêu bốn ngày gần nhất.
	nam := []ngayVanHanh{}
	for range 5 {
		nam = append(nam, vuongHai)
	}
	if k := gomDieuKien(nam)[4]; k.SnagDays != 5 || len(k.SnagDates) != 4 {
		t.Fatalf("%+v", k)
	}
}

func TestI021_PhutChoGioDong(t *testing.T) {
	x := ngayDep()
	x.don = []donDoi{
		{phien: 1, giayDuyet: gioDongTu, giayDoi: 300, thieuVet: false}, {phien: 2, giayDuyet: gioDongDen - 1, giayDoi: 420, thieuVet: false}, // 07:00 và 08:59:59
		{phien: 3, giayDuyet: gioDongTu - 1, giayDoi: 6000, thieuVet: false}, {phien: 4, giayDuyet: gioDongDen, giayDoi: 6000, thieuVet: false}, // ngoài giờ đông
		{phien: 5, giayDuyet: gioDongTu, giayDoi: 60, thieuVet: true}, // món chưa ra hết: biết 60 giây đầu nhưng không phải lần đợi thật
	}
	if so := gomVanHanh([]ngayVanHanh{x}); so.PeakWaitOrders != 2 || so.PeakUntracedOrders != 1 || *so.PeakWaitMinutes != "6.0" || so.LongWaitTables != 2 {
		t.Fatalf("%+v", so)
	}
	if so := gomVanHanh(nil); so.PeakWaitMinutes != nil {
		t.Fatalf("không đơn nào mà có trung bình: %+v", so)
	}
}

const vanHanhFixture = `SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_viec(o bigint, duyet timestamptz, ra interval) RETURNS void LANGUAGE plpgsql AS $$
DECLARE j bigint; anh jsonb;
BEGIN
 INSERT INTO station_job(sales_order_id,station_code,position,status,created_at) VALUES(o,'quay',1,CASE WHEN ra IS NULL THEN 'pending' ELSE 'served' END,duyet) RETURNING id INTO j;
 -- Món chưa ra mà bàn đã có hoá đơn thì lúc đóng bàn việc ấy đã thành cancelled (hoadon.DongPhien).
 IF ra IS NULL THEN UPDATE station_job SET status = 'cancelled' WHERE id = j;
 ELSE
  anh := jsonb_build_object('id',j,'status','made');
  INSERT INTO record_revision(target_table_code,target_row,before_image,after_image,reason,person_id,created_at)
  VALUES('station_job',j,anh,anh||'{"status":"served"}','thử',current_setting('shop.actor_person_id')::bigint,duyet+ra);
 END IF;
END $$;
DO $$
DECLARE s bigint; o bigint; nguoi bigint := current_setting('shop.actor_person_id')::bigint; r bigint; anh jsonb;
BEGIN
 PERFORM set_config('shop.revision_reason','thử',true);
 -- 14/3: bàn 07:30 gọi hai lần, đợi 5 rồi 12 phút, đơn đầu khách gửi 07:30 mà quầy duyệt 07:31; một bàn món chưa ra; bàn còn lại không có việc trạm.
 SELECT table_session_id INTO STRICT s FROM bill WHERE due_vnd = 8000 AND sale_date = '1994-03-14';
 FOR o IN SELECT id FROM sales_order WHERE table_session_id = s ORDER BY created_at LIMIT 1 LOOP PERFORM pg_temp.t_viec(o,'1994-03-14T07:31+07','5 min'); END LOOP;
 FOR o IN SELECT id FROM sales_order WHERE table_session_id = s ORDER BY created_at DESC LIMIT 1 LOOP PERFORM pg_temp.t_viec(o,'1994-03-14T08:10+07','12 min'); END LOOP;
 -- Đơn huỷ ở bàn ấy, có việc đợi rất lâu: không vào đâu cả.
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at) SELECT 'staff_pos','completed',s,dining_table_id,gen_random_uuid()::text,'1994-03-14T07:20+07' FROM table_session_member WHERE table_session_id = s RETURNING id INTO o;
 PERFORM pg_temp.t_viec(o,'1994-03-14T07:20+07','59 min');
 UPDATE sales_order SET status = 'cancelled' WHERE id = o;
 UPDATE record_revision SET revised_at = '1994-03-14T08:20+07' WHERE target_table_code = 'sales_order' AND target_row = o;
 SELECT o2.id INTO STRICT o FROM bill b JOIN sales_order o2 ON o2.table_session_id = b.table_session_id WHERE b.due_vnd = 4000 AND b.sale_date = '1994-03-14';
 PERFORM pg_temp.t_viec(o,'1994-03-14T07:30+07',NULL);
 -- Bàn 3.000: một phần ra sau 3 phút, phần kia không bao giờ ra. Không được gọi là đợi 3 phút.
 SELECT o2.id INTO STRICT o FROM bill b JOIN sales_order o2 ON o2.table_session_id = b.table_session_id WHERE b.due_vnd = 3000 AND b.sale_date = '1994-03-14' AND o2.status <> 'cancelled';
 PERFORM pg_temp.t_viec(o,'1994-03-14T07:30+07','3 min');
 INSERT INTO station_job(sales_order_id,order_line_id,order_line_component_id,line_quantity,component_quantity,station_code,position,status,created_at)
 SELECT o,l.id,c.id,l.quantity,c.quantity,'trang_banh',1,'pending','1994-03-14T07:30+07' FROM order_line l JOIN order_line_component c ON c.order_line_id = l.id WHERE l.sales_order_id = o LIMIT 1;
 UPDATE station_job SET status = 'cancelled' WHERE sales_order_id = o AND status = 'pending';
 -- Từ chối một đơn chưa nhận: không phải huỷ.
 INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,customer_name,customer_needed_at,submission_code,created_at) VALUES('pickup','pending_confirmation','shop_pickup','0912345678','x','1994-03-15T08:00+07',gen_random_uuid()::text,'1994-03-15T07:00+07') RETURNING id INTO o;
 UPDATE sales_order SET status = 'cancelled' WHERE id = o;
 UPDATE record_revision SET revised_at = '1994-03-15T07:05+07' WHERE target_table_code = 'sales_order' AND target_row = o;
 -- Đơn tới lấy đã nhận, quầy chuyển vào bàn 8.000 (VDB-13): đơn cũ huỷ mà không phải khách mất; lượt mới mang vết ra món lúc chuyển, không phải lần đợi 0 phút.
 INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,customer_needed_at,submission_code,created_at) VALUES('pickup','confirmed','shop_pickup','0912345679','1994-03-14T08:00+07',gen_random_uuid()::text,'1994-03-14T07:00+07') RETURNING id INTO o;
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at) SELECT 'staff_pos','completed',s,dining_table_id,gen_random_uuid()::text,'1994-03-14T08:05+07' FROM table_session_member WHERE table_session_id = s RETURNING id INTO r;
 PERFORM pg_temp.t_viec(r,'1994-03-14T08:05+07','0 min');
 INSERT INTO sales_order_seating(from_sales_order_id,to_sales_order_id) VALUES(o,r);
 UPDATE sales_order SET status = 'cancelled' WHERE id = o;
 UPDATE record_revision SET revised_at = '1994-03-14T08:21+07' WHERE target_table_code = 'sales_order' AND target_row = o;
 INSERT INTO daily_minimum(sale_date,minimum_banh,minimum_workers,created_at) VALUES('1994-03-14',100,3,'1994-03-13T20:00+07'),('1994-03-15',100,3,'1994-03-15T00:00+07');
 -- Khai hai lần: lần sau thắng.
 INSERT INTO workers_present_declaration(sale_date,worker_count,created_at) VALUES('1994-03-14',2,'1994-03-14T06:00+07'),('1994-03-14',3,'1994-03-14T07:00+07'),('1994-03-15',2,'1994-03-15T06:00+07');
 -- Dừng từ trước giờ mở tới 06:10, và dừng 10:50 quên mở: chỉ 20 phút nằm trong giờ bán ngày 15; tối 16 dừng thì không tính.
 INSERT INTO order_intake_pause(started_at,ended_at,ended_by_person_id) VALUES('1994-03-15T05:00+07','1994-03-15T06:10+07',nguoi),('1994-03-15T10:50+07','1994-03-15T23:00+07',nguoi),('1994-03-16T11:00+07','1994-03-16T20:00+07',nguoi);
 -- Làm sai: một lời ghi còn, một lời ghi đã huỷ.
 SELECT j.id, j.sales_order_id INTO STRICT r, o FROM station_job j JOIN sales_order x ON x.id = j.sales_order_id WHERE x.status = 'cancelled' AND x.created_at = '1994-03-14T07:20+07';
 INSERT INTO wrong_make_note(station_job_id,sales_order_id,created_at) VALUES(r,o,'1994-03-14T08:30+07');
 INSERT INTO wrong_make_note(station_job_id,sales_order_id,created_at,cancelled_at,cancelled_by_person_id) VALUES(r,o,'1994-03-14T08:31+07','1994-03-14T08:32+07',nguoi);
 -- Két: ngày 14 đối soát xong; ngày 15 đối soát rồi mở lại; ngày 16 mới đếm.
 INSERT INTO opening_float(sale_date) VALUES('1994-03-14'),('1994-03-15');
 INSERT INTO opening_float_line(opening_float_id,denomination_vnd,amount_vnd) SELECT id,1000,1000 FROM opening_float WHERE sale_date IN ('1994-03-14','1994-03-15');
 INSERT INTO cash_count(sale_date) VALUES('1994-03-14'),('1994-03-15'),('1994-03-16');
 INSERT INTO cash_count_line(cash_count_id,denomination_vnd,amount_vnd) SELECT id,1000,1000 FROM cash_count WHERE sale_date BETWEEN '1994-03-14' AND '1994-03-16';
 INSERT INTO reconciled_day(sale_date,gap_vnd) VALUES('1994-03-14',0),('1994-03-15',0);
 INSERT INTO reconciled_day_reopening(reconciled_day_id,sale_date,reason) SELECT id,sale_date,'thử' FROM reconciled_day WHERE sale_date = '1994-03-15';
 -- Nguyên liệu: ngày 14 ghi lượng dùng; ngày 15 chỉ ghi mua.
 INSERT INTO supply_item(name) VALUES('tky11 gạo') RETURNING id INTO s;
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(s,'1994-03-14','used',1),(s,'1994-03-15','purchased',1);
 -- Công: một người làm ba ngày. Tiền tuần của ngày 14 ghi ở thứ Bảy 19/3; người kia ngày 16 có tiền ngày đã bỏ.
 INSERT INTO person(display_name,is_owner) VALUES('tky11 người tuần',false) RETURNING id INTO s;
 INSERT INTO attendance_day(worker_person_id,work_date) VALUES(s,'1994-03-14'),(s,'1994-03-15');
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) VALUES(s,'tuan','1994-03-19',1000);
 INSERT INTO person(display_name,is_owner) VALUES('tky11 người ngày',false) RETURNING id INTO s;
 INSERT INTO attendance_day(worker_person_id,work_date) VALUES(s,'1994-03-15'),(s,'1994-03-16');
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) VALUES(s,'ngay','1994-03-15',1000);
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd,voided_at,voided_by_person_id) VALUES(s,'ngay','1994-03-16',1000,now(),nguoi);
END $$;`

func TestI021_VanHanhKyDocDungSo(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, khachKyFixture)
	runFixture(t, tx, vanHanhFixture)
	so, err := newRepository(tx).docVanHanhNgay(ctx, "1994-03-14", "1994-03-16")
	if err != nil {
		t.Fatal(err)
	}
	hai, ba, tu := so["1994-03-14"], so["1994-03-15"], so["1994-03-16"]
	if hai.canNguoi != 3 || hai.khaiNguoi != 3 || !hai.datTruoc || hai.huy != 1 || hai.giayDung != 0 || hai.xet(DkNguoi) != dat {
		t.Fatalf("14/3: %+v", hai)
	}
	if ba.khaiNguoi != 2 || ba.datTruoc || ba.huy != 0 || ba.hoan != 1 || ba.giayDung != 1200 || ba.xet(DkNguoi) != vuong || tu.giayDung != 0 {
		t.Fatalf("15/3: %+v 16/3: %+v", ba, tu)
	}
	if hai.sai != 1 || ba.sai != 0 {
		t.Fatalf("làm sai: %d %d", hai.sai, ba.sai)
	}
	if !hai.daDem || !hai.daDoiSoat || !ba.daDem || ba.daDoiSoat || !tu.daDem || tu.daDoiSoat {
		t.Fatalf("két: %+v %+v %+v", hai, ba, tu)
	}
	if !hai.ghiNguyenLieu || ba.ghiNguyenLieu || tu.ghiNguyenLieu || !hai.duCong || !ba.duCong || tu.duCong {
		t.Fatalf("nếp ghi sổ: %+v %+v %+v", hai, ba, tu)
	}
	gop := gomVanHanh([]ngayVanHanh{hai})
	if len(hai.don) != 4 || gop.PeakWaitOrders != 2 || *gop.PeakWaitMinutes != "8.5" || gop.PeakUntracedOrders != 2 || gop.LongWaitTables != 1 {
		t.Fatalf("đợi: %+v %+v", hai.don, gop)
	}
	// Cùng phép đợi với phần chấm sao.
	runFixture(t, tx, `INSERT INTO table_session_rating(table_session_id,device_key,stars) SELECT table_session_id,'00000000-0000-0000-0000-00000000000a',4 FROM bill WHERE due_vnd IN (3000, 8000) AND sale_date = '1994-03-14' ORDER BY due_vnd;`)
	sao, err := newRepository(tx).docKhachSao(ctx, "1994-03-14", "1994-03-14")
	bangGiay := map[int64]bool{}
	for _, x := range sao {
		bangGiay[x.giayDoi] = x.thieuVet
	}
	if err != nil || !reflect.DeepEqual(bangGiay, map[int64]bool{720: false, 180: true}) {
		t.Fatalf("hai phép đợi khác nhau: %+v %v", sao, err)
	}
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	// Đứng ở 16/3: hôm nay có hoá đơn nhưng không tính, nên kỳ trước cũng chỉ lấy hai ngày 7 và 8.
	out, err := docVanHanhKy(ctx, tx, time.Date(1994, 3, 16, 12, 0, 0, 0, loc).UTC(), "week", "1994-03-16")
	if err != nil {
		t.Fatal(err)
	}
	if out.Period.SaleDays != 3 || out.Current.Days != 2 || out.Current.IncompleteDays != 2 || out.Current.ShortHandedDays != 1 || out.Previous == nil || out.Previous.Days != 2 || len(out.Conditions) != 7 || len(out.Habits) != 6 || out.Rules != (LuatVanHanh{10, 3, "07:00", "09:00", 7, 90}) {
		t.Fatalf("%+v", out)
	}
	ra, _ := json.Marshal(out)
	if strings.Contains(string(ra), "person") || strings.Contains(string(ra), "name") {
		t.Fatal("phản hồi mang tên người")
	}
}
