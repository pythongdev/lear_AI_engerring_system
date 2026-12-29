package tongket

// TKY-22 — tiền công của khối đúng bằng khoản tiền công trong lãi; ô thiếu giờ không làm số mỗi giờ cao giả; không tên, không mã người. Dữ liệu tháng 5–6/1995, lùi lại sau ca.

import (
	"context"
	"encoding/json"
	"reflect"
	"regexp"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tiencong"
)

const conNguoiFixture = `SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE s bigint; an bigint; binh bigint; v bigint; d date; nguoi bigint;
BEGIN
 INSERT INTO person(display_name,is_owner) VALUES('tky22 chủ',true) RETURNING id INTO nguoi;
 PERFORM set_config('shop.actor_person_id',nguoi::text,true);
 PERFORM set_config('shop.revision_reason','thử',true);
 INSERT INTO person(display_name,is_owner) VALUES('tky22 An',false) RETURNING id INTO an;
 INSERT INTO person(display_name,is_owner) VALUES('tky22 Bình',false) RETURNING id INTO binh;
 INSERT INTO hourly_rate(worker_person_id,effective_date,amount_vnd) VALUES(an,'1995-01-01',30000),(binh,'1995-01-01',25001);
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,1000,1000,'1995-05-01','1995-05-01T08:00+07');
 FOR d IN SELECT n::date FROM generate_series(date '1995-05-22', date '1995-06-18', interval '1 day') n LOOP
  INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
  INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) SELECT s,x,x,d,d+time '08:00' FROM (SELECT CASE WHEN extract(isodow FROM d)=6 THEN 400000 ELSE 200000 END AS x) q;
  INSERT INTO attendance_day(worker_person_id,work_date,arrived_at,left_at) VALUES
   (an,d,(d+time '06:00')+CASE WHEN d='1995-06-15' THEN interval '5 min' ELSE interval '0' END,(d+time '10:00')+CASE WHEN d='1995-06-16' THEN interval '30 min' ELSE interval '0' END);
  -- Bình: 13/6 quên giờ về, 14/6 còn giờ hẹn về để tính tạm, 15/6 đến sau hẹn bốn phút, 17/6 nghỉ có báo.
  IF d <> '1995-06-17' THEN INSERT INTO attendance_day(worker_person_id,work_date,arrived_at,left_at) VALUES
   (binh,d,(d+time '06:00')+CASE WHEN d='1995-06-15' THEN interval '4 min' ELSE interval '0' END,CASE WHEN d IN ('1995-06-13','1995-06-14') THEN NULL ELSE d+time '09:00' END); END IF;
 END LOOP;
 INSERT INTO arrival_notice(worker_person_id,work_date,arrive_at,leave_at,submission_code) VALUES
  (binh,'1995-06-14','1995-06-14T06:00+07','1995-06-14T09:00+07','tky22-1'),(an,'1995-06-15','1995-06-15T06:00+07',NULL,'tky22-2'),
  (binh,'1995-06-15','1995-06-15T06:00+07',NULL,'tky22-3'),(an,'1995-06-16','1995-06-16T06:00+07','1995-06-16T10:00+07','tky22-4');
 -- Máy không nhận báo nghỉ cho ngày đã qua, nên dựng dữ liệu cũ phải tắt trigger trong đúng hai lệnh này.
 PERFORM set_config('session_replication_role','replica',true);
 INSERT INTO leave_notice(person_id,leave_date,submission_code,created_at) VALUES(binh,'1995-06-17','tky22-a','1995-06-16T20:00+07');
 INSERT INTO leave_notice(person_id,leave_date,submission_code,created_at,cancelled_at,cancelled_by_person_id) VALUES(an,'1995-06-18','tky22-b','1995-06-16T20:00+07','1995-06-17T08:00+07',an);
 PERFORM set_config('session_replication_role','origin',true);
 INSERT INTO assigned_task(content,assignee_person_id,created_at) VALUES('tky22 xong',an,'1995-06-12T00:00+07') RETURNING id INTO v;
 INSERT INTO assigned_task_mark(assigned_task_id,mark_code,person_id,created_at) VALUES(v,'undone',an,'1995-06-12T09:00+07'),(v,'done',an,'1995-06-12T10:00+07');
 INSERT INTO assigned_task(content,assignee_person_id,created_at) VALUES('tky22 bỏ dấu',an,'1995-06-18T23:59+07') RETURNING id INTO v;
 INSERT INTO assigned_task_mark(assigned_task_id,mark_code,person_id,created_at) VALUES(v,'done',an,'1995-06-19T09:00+07'),(v,'undone',an,'1995-06-19T10:00+07');
 INSERT INTO assigned_task(content,assignee_person_id,created_at) VALUES('tky22 tuần sau',an,'1995-06-19T00:00+07');
 INSERT INTO staff_review(worker_person_id,period_code,period_start_date,rating_code) VALUES(an,'week','1995-06-12','good'),(binh,'day','1995-06-18','needs_work'),(binh,'day','1995-06-11','ok');
 INSERT INTO station_skill(worker_person_id,station_code) VALUES(an,'quay'),(an,'gap_banh'),(binh,'quay');
 INSERT INTO station_skill(worker_person_id,station_code,hidden_at,hidden_by_person_id) VALUES(binh,'canh',now(),nguoi);
END $$;`

func TestI053_ConNguoiKyDungSoCuaSo(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	// Gói khác tick trạm trong cùng database thử; phần này đọc cả sổ nên dọn trong giao dịch sẽ lùi lại.
	runFixture(t, tx, `DELETE FROM station_skill;`)
	doc := func(gio int, date string) ConNguoiKy {
		t.Helper()
		out, e := docConNguoi(ctx, tx, time.Date(1995, 6, 18, gio, 0, 0, 0, loc).UTC(), "week", date)
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	if rong := doc(12, "1995-06-18"); rong.Stations.Recorded || rong.Stations.ThinStations != 0 || len(rong.Stations.Items) != 5 || rong.Current.RevenuePerHourVnd != nil || rong.Tasks.DonePercent != nil || rong.Leave.NoBreakPeople != nil || rong.Rhythm.Status != ThuThieu {
		t.Fatalf("chưa có gì: %+v", rong)
	}
	runFixture(t, tx, conNguoiFixture)
	out := doc(12, "1995-06-18")
	n := out.Current
	if n.Cells != 13 || n.WorkMinutes != 2601 || n.UncountedCells != 1 || n.ProvisionalCells != 1 || n.OvertimeMinutes != 30 || n.TimedCells != 4 || n.LateCells != 1 {
		t.Fatalf("giờ công: %+v", n)
	}
	// Ngày 13 thiếu giờ về của một người nên đứng ngoài: 1.400.000 đ chia 2.361 phút.
	if n.HourDays != 6 || n.UncountedDays != 1 || *n.RevenuePerHourVnd != 35578 || out.Previous == nil || *out.Previous.RevenuePerHourVnd != 32653 || *out.RevenuePerHourPercent != 9 {
		t.Fatalf("mỗi giờ công: %+v, trước %+v", n, out.Previous)
	}
	for _, ky := range []struct {
		tu, den string
		co      *CongKy
	}{{"1995-06-12", "1995-06-18", n.Wages}, {"1995-06-05", "1995-06-11", out.Previous.Wages}} {
		ngay, e := DocLoiLaiKhoang(ctx, tx, ky.tu, ky.den)
		if e != nil {
			t.Fatal(e)
		}
		var tong int64
		for _, d := range ngay {
			for _, l := range d.Lines {
				if l.Code == KhoanCong && l.AmountVnd != nil {
					tong += *l.AmountVnd
				}
			}
		}
		if ky.co == nil || tong == 0 || *ky.co.AmountVnd != tong {
			t.Fatalf("tiền công %s: %+v, cộng từng ngày %d", ky.tu, ky.co, tong)
		}
	}
	if n.Wages.Status != ConThieu || out.Previous.Wages.Status != TamTinh {
		t.Fatalf("cờ tiền công: %s, %s", n.Wages.Status, out.Previous.Wages.Status)
	}
	r := out.Rhythm
	if r.From != "1995-05-22" || r.To != "1995-06-18" || r.Status != ThuLech || *r.HeavyWeekday != 6 || *r.LightWeekday != 5 || *r.GapPercent != 128 || r.Weekdays[1].Days != 3 || *r.Weekdays[5].RevenuePerHourVnd != 64000 {
		t.Fatalf("theo thứ: %+v", r)
	}
	if out.Leave.Notices != 1 || out.Leave.NoticeDays != 1 || *out.Leave.NoBreakPeople != 1 {
		t.Fatalf("nghỉ: %+v", out.Leave)
	}
	if out.Tasks.Assigned != 2 || out.Tasks.Done != 1 || *out.Tasks.DonePercent != 50 || out.Reviews != (DanhGiaKy{1, 0, 1}) {
		t.Fatalf("việc và đánh giá: %+v %+v", out.Tasks, out.Reviews)
	}
	if muon := (TramKy{true, []TramNguoi{{"quay", 2}, {"trang_banh", 0}, {"gap_banh", 1}, {"canh", 0}, {"don_ban", 0}}, 4}); !reflect.DeepEqual(out.Stations, muon) {
		t.Fatalf("trạm: %+v", out.Stations)
	}
	// Mới 8 giờ sáng: hôm nay chưa bán xong, đứng ngoài phép chia; còn sáu ngày thì chưa xét ai không nghỉ.
	if s := doc(8, "1995-06-18"); s.Current.HourDays != 5 || s.Rhythm.To != "1995-06-17" || s.Leave.NoBreakPeople != nil || s.Current.Cells != 13 {
		t.Fatalf("giữa buổi: %+v %+v", s.Current, s.Rhythm)
	}
	ra, _ := json.Marshal(out)
	if x := regexp.MustCompile(`tky22|person_id|worker|_name"|"name"|Nguoi`).Find(ra); x != nil {
		t.Fatalf("phản hồi mang dấu của người: %s", x)
	}
}

func TestQC14_NhipGioCongMocVaDuNgay(t *testing.T) {
	dung := func(soNgay int, caoVnd int64) NhipGioCong {
		ngay, theo := []NgayKy{}, map[string]tiencong.GioNgay{}
		for i := range soNgay {
			for j, ban := range []int64{100_000, caoVnd} {
				d := time.Date(2026, 1, 5+7*i+j, 0, 0, 0, 0, time.UTC).Format(time.DateOnly)
				ngay = append(ngay, NgayKy{SaleDate: d, TotalVnd: ban, OrderCount: 1})
				theo[d] = tiencong.GioNgay{WorkDate: d, Cells: 1, Minutes: 60}
			}
		}
		return nhipGioCong(ngay, theo, "2026-12-31")
	}
	if x := dung(3, 112_000); x.Status != ThuLech || *x.HeavyWeekday != 2 || *x.LightWeekday != 1 || *x.GapPercent != 12 {
		t.Fatalf("đúng mốc: %+v", x)
	}
	if x := dung(3, 111_999); x.Status != ThuDeu || x.HeavyWeekday != nil || x.LightWeekday != nil || x.GapPercent != nil {
		t.Fatalf("dưới mốc: %+v", x)
	}
	if x := dung(2, 300_000); x.Status != ThuThieu || x.HeavyWeekday != nil || len(x.Weekdays) != 7 || x.Weekdays[1].Days != 2 {
		t.Fatalf("mỗi thứ hai ngày: %+v", x)
	}
}
