package tongket_test

// TKY-02 — ADR-186 điểm 3: lãi của kỳ bằng đúng tổng lãi từng ngày của GET /sale-days/{sale_date}/profit. Dữ liệu ở năm 1998.

import (
	"reflect"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/khoanchi"
	"banhcuon/be/internal/tongket"
)

// Quán bán mọi ngày trừ Chủ nhật từ 5/1 tới 10/3/1998. Tháng 1 có hoá đơn nhà, công chủ quán, điện; tháng 2 điện chưa ghi (tạm lấy
// tháng 1); nước mới có hoá đơn tháng 3 nên tháng 1, 2 thiếu. Tiền công trả theo tuần, có tuần chia theo phút, có ngày thiếu giờ về.
const laiKySQL = `
DO $$
DECLARE d date; s bigint; an bigint; binh bigint; rau bigint; gao bigint; hanh bigint; xgao bigint; nha bigint; chuq bigint; dien bigint; nuoc bigint; xang bigint; sua bigint;
 chu bigint := current_setting('shop.actor_person_id')::bigint;
BEGIN
 INSERT INTO person(display_name) VALUES('tky02 An') RETURNING id INTO an;
 INSERT INTO person(display_name) VALUES('tky02 Bình') RETURNING id INTO binh;
 INSERT INTO hourly_rate(worker_person_id,effective_date,amount_vnd,created_by_person_id) VALUES(binh,'1998-01-01',7001,chu);
 INSERT INTO expense_category(name,paid_from_till,tracks_supply) VALUES('tky02 Rau',false,true) RETURNING id INTO rau;
 INSERT INTO supply_item(name,purchase_unit) VALUES('tky02 Gạo','kg') RETURNING id INTO gao;
 INSERT INTO supply_item(name,purchase_unit) VALUES('tky02 Hành','kg') RETURNING id INTO hanh;
 INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(rau,'tky02 Gạo',true,gao) RETURNING id INTO xgao;
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(hanh,'1998-02-10','purchased',1);
 -- Quán có số từ trước tháng 1, nên lãi tháng 1 tính từ mùng 1 dù ca này chạy trước hay sau ca khác.
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,1000,1000,'1997-12-31','1997-12-31T08:00:00+07');
 FOR d IN SELECT n::date FROM generate_series(date '1998-01-05', date '1998-03-10', interval '1 day') n LOOP
  CONTINUE WHEN extract(isodow FROM d) = 7;
  INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
  INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,100003,100003,d,d+time '08:00');
  INSERT INTO attendance_day(worker_person_id,work_date,arrived_at,left_at) VALUES
   (an,d,d+time '06:00',d+time '09:00'+(extract(day FROM d)::int%5)*interval '7 min'),
   (binh,d,d+time '06:00',CASE WHEN d='1998-02-12' THEN NULL ELSE d+time '08:13' END);
  IF extract(isodow FROM d) IN (1,4) THEN
   INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(gao,d,'purchased',3);
   INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES(rau,xgao,10000+extract(day FROM d)::int*11,d,d);
  END IF;
  -- Thứ Bảy không ghi lượng dùng: máy lấy trung bình.
  IF extract(isodow FROM d) <> 6 THEN INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(gao,d,'used',1.7); END IF;
 END LOOP;
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) SELECT an,'tuan',n::date,100001 FROM generate_series(date '1998-01-10',date '1998-03-07',interval '7 day') n;
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) VALUES(an,'ngay','1998-02-18',30000);
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tky02 Nhà',false,true) RETURNING id INTO nha;
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tky02 Công chủ quán',false,true) RETURNING id INTO chuq;
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tky02 Điện',false,true) RETURNING id INTO dien;
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tky02 Nước',false,true) RETURNING id INTO nuoc;
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,bill_month) VALUES
  (nha,500003,'1998-01-05','1998-01-01'),(nha,500003,'1998-02-05','1998-02-01'),(nha,500003,'1998-03-05','1998-03-01'),
  (chuq,300001,'1998-01-31','1998-01-01'),(chuq,300001,'1998-02-28','1998-02-01'),(dien,70001,'1998-02-03','1998-01-01'),(nuoc,9001,'1998-03-09','1998-03-01');
 INSERT INTO expense_category(name,paid_from_till) VALUES('tky02 Xăng',false) RETURNING id INTO xang;
 INSERT INTO expense_category(name,paid_from_till) VALUES('tky02 Sửa quán',false) RETURNING id INTO sua;
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,spread_days) VALUES(xang,10001,'1998-02-03',7),(xang,5000,'1998-02-27',10),(sua,400000,'1998-02-24',1);
 INSERT INTO holiday_bonus(worker_person_id,amount_vnd,paid_date,spread_days) VALUES(an,100001,'1998-02-20',30);
END $$;`

func TestI054_LaiKyBangDungTongLaiTungNgay(t *testing.T) {
	m := dungMayKy(t, "1998-03-10")
	m.sql(laiKySQL)
	// Trả lại sổ cho ca khác của gói: thứ và loại chi của ca này mang ngày sớm hơn dữ liệu của chúng.
	defer m.sql(`
UPDATE expense_item SET deleted_at='1998-03-11T10:00:00+07',deleted_by_person_id=current_setting('shop.actor_person_id')::bigint WHERE name LIKE 'tky02 %';
UPDATE supply_item SET deleted_at='1998-03-11T10:00:00+07',deleted_by_person_id=current_setting('shop.actor_person_id')::bigint WHERE name LIKE 'tky02 %';
UPDATE expense_category SET billed_monthly=false WHERE name LIKE 'tky02 %' AND billed_monthly;`)
	// Đọc bằng cửa một ngày, mỗi ngày một lần.
	ngayDaDoc := map[string]tongket.DayProfit{}
	ngay := func(d string) tongket.DayProfit {
		t.Helper()
		if x, co := ngayDaDoc[d]; co {
			return x
		}
		x, err := m.svc.DocLoiLai(m.ctx, m.chu, d)
		if err != nil {
			t.Fatal(err)
		}
		ngayDaDoc[d] = x
		return x
	}
	chi := khoanchi.NewService(m.pool)
	kiem := func(ten string, x *tongket.LaiKy, tu, den string) {
		t.Helper()
		if x == nil || x.From != tu || x.To != den {
			t.Fatalf("%s: %+v", ten, x)
		}
		var ban, tongChi, lai, thieu, tam int64
		muon, thang, khac := map[string]int64{}, map[string]int64{}, map[string]int64{}
		a, _ := time.Parse(time.DateOnly, tu)
		for ; a.Format(time.DateOnly) <= den; a = a.AddDate(0, 0, 1) {
			d := ngay(a.Format(time.DateOnly))
			ban, tongChi, lai = ban+d.RevenueVnd, tongChi+d.ExpenseTotalVnd, lai+d.ProfitVnd
			switch d.Status {
			case tongket.ConThieu:
				thieu++
			case tongket.TamTinh:
				tam++
			}
			for _, l := range d.Lines {
				if l.AmountVnd != nil {
					muon[l.Code] += *l.AmountVnd
				}
			}
			for _, k := range d.Other {
				khac[k.CategoryName] += k.AmountVnd
			}
			tt, err := chi.DocTraThang(m.ctx, m.chu, d.SaleDate)
			if err != nil {
				t.Fatal(err)
			}
			for _, k := range tt.Items {
				if k.Day != nil {
					thang[k.Name] += *k.Day
				}
			}
		}
		if x.RevenueVnd != ban || x.ExpenseTotalVnd != tongChi || x.ProfitVnd != lai || x.MissingDays != thieu || x.ProvisionalDays != tam {
			t.Fatalf("%s: kỳ bán %d chi %d lãi %d thiếu %d tạm %d; cộng ngày %d %d %d %d %d", ten, x.RevenueVnd, x.ExpenseTotalVnd, x.ProfitVnd, x.MissingDays, x.ProvisionalDays, ban, tongChi, lai, thieu, tam)
		}
		co, phanTram := map[string]int64{}, *x.ProfitPercent
		for _, k := range x.Items {
			if k.AmountVnd == nil {
				continue
			}
			co[k.Code] += *k.AmountVnd
			phanTram += *k.RevenuePercent
			switch k.Code {
			case tongket.KhoanThang:
				if thang[*k.Name] != *k.AmountVnd {
					t.Fatalf("%s, %s: %d, cộng ngày %d", ten, *k.Name, *k.AmountVnd, thang[*k.Name])
				}
			case tongket.KhoanKhac:
				if khac[*k.Name] != *k.AmountVnd {
					t.Fatalf("%s, %s: %d, cộng ngày %d", ten, *k.Name, *k.AmountVnd, khac[*k.Name])
				}
			}
		}
		for ma, n := range muon {
			if co[ma] != n {
				t.Fatalf("%s, khoản %s: %d, cộng ngày %d", ten, ma, co[ma], n)
			}
		}
		if x.ProfitVnd >= 0 && phanTram != 100 {
			t.Fatalf("%s: phần trăm cộng %d", ten, phanTram)
		}
	}
	doc := func(period, date string) (out tongket.NhinChung) {
		t.Helper()
		m.doc("/owner-periods/overview?period="+period+"&date="+date, &out)
		return out
	}
	hai := doc("month", "1998-02-01")
	kiem("tháng 2", hai.Profit, "1998-02-01", "1998-02-28")
	kiem("tháng 1, 28 ngày", hai.PreviousProfit, "1998-01-01", "1998-01-28")
	kiem("tuần vắt hai tháng", doc("week", "1998-03-01").Profit, "1998-02-23", "1998-03-01")
	kiem("tuần này", doc("week", "1998-03-10").Profit, "1998-03-09", "1998-03-10")
	nam := doc("year", "1998-03-10")
	kiem("năm", nam.Profit, "1998-01-01", "1998-03-10")

	// Ngày lỗ nằm trong tháng, và tiền trả một lần của cả tháng vào đủ tháng ấy.
	if ngay("1998-02-24").ProfitVnd >= 0 {
		t.Fatal("dữ liệu phải có ngày lỗ")
	}
	theo := map[string]tongket.KhoanKy{}
	for _, k := range hai.Profit.Items {
		if k.Name != nil {
			theo[*k.Name] = k
		}
	}
	if *theo["tky02 Nhà"].AmountVnd != 500003 || theo["tky02 Nhà"].Status != tongket.DaChot || *theo["tky02 Công chủ quán"].AmountVnd != 300001 ||
		*theo["tky02 Điện"].AmountVnd != 70001 || theo["tky02 Điện"].Status != tongket.TamTinh ||
		theo["tky02 Nước"].AmountVnd != nil || theo["tky02 Nước"].RevenuePercent != nil || theo["tky02 Nước"].Status != tongket.ConThieu {
		t.Fatalf("khoản tháng: %+v", hai.Profit.Items)
	}

	// Nêu đúng thứ còn thiếu và số ngày; tiền công thiếu không mang tên người.
	thieu := map[string]int64{}
	for _, x := range hai.Profit.Missing {
		ten := x.Code
		if x.Name != nil {
			ten += " " + *x.Name
		}
		thieu[ten] = x.Days
	}
	// Hành có mua từ 10/2, chưa ghi lượng dùng lần nào: thiếu ở mỗi ngày bán từ hôm ấy.
	if muon := map[string]int64{"monthly_expenses tky02 Nước": 28, "supplies tky02 Hành": 17, "wages": 1}; !reflect.DeepEqual(thieu, muon) {
		t.Fatalf("còn thiếu: %v, cần %v", thieu, muon)
	}
	if hai.Profit.Status != tongket.ConThieu {
		t.Fatalf("cờ: %s", hai.Profit.Status)
	}
	if than := m.goi(m.chu, "/owner-periods/overview?period=month&date=1998-02-01").Body.String(); strings.Contains(than, "tky02 An") || strings.Contains(than, "tky02 Bình") {
		t.Fatal("phản hồi của kỳ mang tên người làm")
	}

	// Từng tháng của năm: cộng lại bằng cả năm, và tháng 2 bằng đúng trang của tháng 2.
	var lai int64
	for _, x := range nam.Monthly {
		lai += *x.ProfitVnd
	}
	t2 := nam.Monthly[1]
	if lai != nam.Profit.ProfitVnd || *t2.ProfitVnd != hai.Profit.ProfitVnd || *t2.ProfitPercent != *hai.Profit.ProfitPercent || *t2.ProfitStatus != hai.Profit.Status {
		t.Fatalf("từng tháng: %+v, năm %d", nam.Monthly, nam.Profit.ProfitVnd)
	}
}

// Một ngày thiếu số giữa kỳ là cả kỳ thiếu số, dù ngày cuối đã đủ (TKY-02 A3).
func TestI054_CoCuaKyTheoNgayKemNhat(t *testing.T) {
	ngay := func(d, co string) tongket.DayProfit {
		return tongket.DayProfit{SaleDate: d, RevenueVnd: 100, ProfitVnd: 100, Status: co}
	}
	for _, c := range []struct {
		co         [3]string
		muon       string
		thieu, tam int64
	}{
		{[3]string{tongket.ConThieu, tongket.TamTinh, tongket.DaChot}, tongket.ConThieu, 1, 1},
		{[3]string{tongket.DaChot, tongket.TamTinh, tongket.DaChot}, tongket.TamTinh, 0, 1},
		{[3]string{tongket.DaChot, tongket.DaChot, tongket.DaChot}, tongket.DaChot, 0, 0},
	} {
		x, err := tongket.GopLai([]tongket.DayProfit{ngay("1998-01-01", c.co[0]), ngay("1998-01-02", c.co[1]), ngay("1998-01-03", c.co[2])})
		if err != nil {
			t.Fatal(err)
		}
		if x.Status != c.muon || int64(x.MissingDays) != c.thieu || int64(x.ProvisionalDays) != c.tam {
			t.Fatalf("%v: %+v", c.co, x)
		}
	}
}
