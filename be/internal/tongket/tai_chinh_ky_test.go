package tongket

// TKY-23 — hoà vốn đúng bằng số làm lãi về 0; lãi đi tới tiền bằng hai đường ra một con số. Dữ liệu tháng 5–6/1992, lùi lại sau ca.

import (
	"context"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

// Tuần 15–21/6/1992, Chủ nhật nghỉ. Có đủ mua dư, mua nợ mối và trả nợ, khách nợ và trả nợ, trả trước, hoàn tiền, giảm giá, tạm ứng, thưởng chia
// nhiều ngày, hoá đơn tháng trước trả trong tuần, công chủ quán. Bốn tuần trước bán đều 500.000 mỗi ngày.
const taiChinhFixture = `SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE s bigint; o bigint; b bigint; p bigint; r bigint; an bigint; nguoi bigint; d date; rau bigint; gao bigint; con bigint; moi bigint; nha bigint; dien bigint; cong bigint; sua bigint; xang bigint;
BEGIN
 INSERT INTO person(display_name,is_owner) VALUES('tky23 chủ',true) RETURNING id INTO nguoi;
 PERFORM set_config('shop.actor_person_id',nguoi::text,true);
 PERFORM set_config('shop.revision_reason','thử',true);
 INSERT INTO person(display_name) VALUES('tky23 An') RETURNING id INTO an;
 FOR d IN SELECT n::date FROM generate_series(date '1992-05-11', date '1992-06-20', interval '1 day') n LOOP
  CONTINUE WHEN extract(isodow FROM d) = 7;
  INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
  IF d < '1992-06-15' THEN
   INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,500000,500000,d,d+time '08:00');
  ELSE
   INSERT INTO bill(table_session_id,due_vnd,cash_vnd,transfer_vnd,sale_date,booked_at) VALUES(s,1000000,600000,400000,d,d+time '08:00') RETURNING id INTO b;
   INSERT INTO attendance_day(worker_person_id,work_date) VALUES(an,d);
  END IF;
 END LOOP;
 INSERT INTO refund(bill_id,amount_vnd,method_code,source_method_code,reason,booked_at,sale_date) VALUES(b,30000,'transfer','cash','thử','1992-06-20T09:00+07','1992-06-20');
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,discount_vnd,discount_customer_name,sale_date,booked_at) VALUES(s,50000,40000,10000,'thử','1992-06-15','1992-06-15T09:00+07');
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,debt_vnd,debtor_name,sale_date,booked_at) VALUES(s,100000,100000,'thử','1992-06-16','1992-06-16T09:00+07') RETURNING id INTO b;
 INSERT INTO debt_collection(bill_id,debt_vnd,transfer_vnd,remaining_vnd,booked_at,sale_date) VALUES(b,100000,60000,40000,'1992-06-18T09:00+07','1992-06-18');
 -- Trả trước 200.000 tiền mặt: trả lại 50.000 bằng chuyển khoản, 150.000 thành hoá đơn. Trả trước 70.000 chưa giao.
 INSERT INTO sales_order(channel_code,status,submission_code,handover_code,customer_phone,customer_needed_at,customer_name,created_at) VALUES('phone_preorder','completed','tky23-1','shop_pickup','test-1','1992-06-19T07:00+07','thử','1992-06-17T07:00+07') RETURNING id INTO o;
 INSERT INTO prepayment(sales_order_id,cash_vnd,booked_at,sale_date) VALUES(o,200000,'1992-06-17T07:00+07','1992-06-17') RETURNING id INTO p;
 INSERT INTO refund(prepayment_id,amount_vnd,method_code,reason,booked_at,sale_date) VALUES(p,50000,'transfer','thử','1992-06-18T07:00+07','1992-06-18') RETURNING id INTO r;
 INSERT INTO prepayment_use(prepayment_id,sales_order_id,use_no,cash_before_vnd,transfer_before_vnd,take_cash_vnd,refund_id) VALUES(p,o,1,200000,0,50000,r);
 INSERT INTO bill(sales_order_id,due_vnd,prepaid_cash_vnd,sale_date,booked_at) VALUES(o,150000,150000,'1992-06-19','1992-06-19T07:00+07') RETURNING id INTO b;
 INSERT INTO prepayment_use(prepayment_id,sales_order_id,use_no,cash_before_vnd,transfer_before_vnd,take_cash_vnd,bill_id) VALUES(p,o,2,150000,0,150000,b);
 INSERT INTO sales_order(channel_code,status,submission_code,handover_code,customer_phone,customer_needed_at,customer_name,created_at) VALUES('phone_preorder','confirmed','tky23-2','shop_pickup','test-1','1992-06-22T07:00+07','thử','1992-06-20T07:00+07') RETURNING id INTO o;
 INSERT INTO prepayment(sales_order_id,transfer_vnd,booked_at,sale_date) VALUES(o,70000,'1992-06-20T07:00+07','1992-06-20');
 -- Nguyên liệu: mua 10 kg giá 300.000 trả ngay, 10 kg giá 320.000 mua nợ, mỗi ngày bán dùng 2 kg.
 INSERT INTO expense_category(name,paid_from_till,tracks_supply) VALUES('tky23 Gạo',false,true) RETURNING id INTO rau;
 INSERT INTO supply_item(name,purchase_unit) VALUES('tky23 Gạo','kg') RETURNING id INTO gao;
 INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(rau,'tky23 Gạo',true,gao) RETURNING id INTO con;
 INSERT INTO supplier(name) VALUES('tky23 mối') RETURNING id INTO moi;
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES(rau,con,300000,'1992-06-15','1992-06-15');
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date,supplier_id,on_credit) VALUES(rau,con,320000,'1992-06-18','1992-06-18',moi,true);
 INSERT INTO supplier_payment(supplier_id,amount_vnd,paid_date,paid_from_till,submission_code) VALUES(moi,100000,'1992-06-20',true,'00000000-0000-0000-0000-000000000023');
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(gao,'1992-06-15','purchased',10),(gao,'1992-06-18','purchased',10);
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) SELECT gao,n::date,'used',2 FROM generate_series(date '1992-06-15', date '1992-06-20', interval '1 day') n;
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) VALUES(an,'tuan','1992-06-20',900000);
 INSERT INTO staff_advance(worker_person_id,amount_vnd,paid_date,approver_person_id) VALUES(an,200000,'1992-06-17',nguoi);
 INSERT INTO holiday_bonus(worker_person_id,amount_vnd,paid_date,spread_days) VALUES(an,210000,'1992-06-19',30);
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tky23 Nhà',false,true) RETURNING id INTO nha;
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tky23 Điện',true,true) RETURNING id INTO dien;
 INSERT INTO expense_category(name,paid_from_till,billed_monthly,owner_wage) VALUES('tky23 Công chủ',false,true,true) RETURNING id INTO cong;
 INSERT INTO expense_category(name,paid_from_till) VALUES('tky23 Sửa',false) RETURNING id INTO sua;
 INSERT INTO expense_category(name,paid_from_till) VALUES('tky23 Xăng',true) RETURNING id INTO xang;
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,bill_month) VALUES(nha,3000000,'1992-06-05','1992-06-01'),(dien,620000,'1992-06-16','1992-05-01'),(cong,6000000,'1992-06-20','1992-06-01');
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,spread_days) VALUES(sua,70000,'1992-06-15',7),(xang,90000,'1992-06-20',30);
 -- Khoản đã xoá không được cộng ở đâu cả.
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,deleted_at,deleted_by_person_id) VALUES(sua,41000,'1992-06-16',now(),nguoi);
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date,supplier_id,on_credit,deleted_at,deleted_by_person_id) VALUES(rau,con,53000,'1992-06-16','1992-06-16',moi,true,now(),nguoi);
 INSERT INTO supplier_payment(supplier_id,amount_vnd,paid_date,paid_from_till,submission_code,deleted_at,deleted_by_person_id) VALUES(moi,27000,'1992-06-16',true,'00000000-0000-0000-0000-000000000024',now(),nguoi),(moi,29000,'1992-06-16',false,'00000000-0000-0000-0000-000000000025',now(),nguoi);
END $$;`

func buoc(ds []BuocTien) map[string]int64 {
	out := map[string]int64{}
	for _, x := range ds {
		out[x.Code] = x.AmountVnd
	}
	return out
}

func TestI054_TaiChinhKyHoaVonVaTienThat(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(ngay, gio int, period, date string) TaiChinhKy {
		t.Helper()
		out, e := docTaiChinh(ctx, tx, time.Date(1992, 6, ngay, gio, 0, 0, 0, loc).UTC(), period, date)
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	if rong := doc(21, 12, "week", "1992-06-21"); rong.Profit != nil || rong.BreakEven != nil || rong.Costs != nil || rong.Cash != nil || rong.WhatIf != nil || len(rong.Pace.Items) != 0 {
		t.Fatalf("chưa có số: %+v", rong)
	}
	runFixture(t, tx, taiChinhFixture)
	out := doc(21, 12, "week", "1992-06-21")
	if out.Profit.RevenueVnd != 6_260_000 || out.Profit.ProfitVnd != 2_646_333 || !out.HasOwnerWage {
		t.Fatalf("lãi nền của ca: %+v", out.Profit)
	}

	// A2, A3: hai đường, từng bước đúng số tính tay.
	c := out.Cash
	if c.IncreaseVnd != 4_000_000 || congBuoc(0, c.Places) != 4_000_000 || congBuoc(c.ProfitVnd, c.Steps) != 4_000_000 {
		t.Errorf("tiền tăng thật: %+v", c)
	}
	if got, want := buoc(c.Steps), map[string]int64{"owner_wage": 1_400_000, "supplies_unused": -248_000, "monthly_bills": 224_667, "other_spread": -84_000, "bonus_spread": -189_000,
		"bought_on_credit": 320_000, "suppliers_paid": -100_000, "customer_debt": -40_000, "prepayments": 70_000, "advances_ahead": 0}; !reflect.DeepEqual(got, want) {
		t.Errorf("từ lãi xuống: %v", got)
	}
	if got, want := buoc(c.Places), map[string]int64{"cash": 2_620_000, "bank": 2_450_000, "own_money": -1_070_000}; !reflect.DeepEqual(got, want) {
		t.Errorf("từ nơi tiền nằm lên: %v", got)
	}

	// A1: bán đúng mức hoà vốn mỗi ngày, nguyên liệu theo cùng tỉ lệ, thì lãi về 0.
	h := out.BreakEven
	if h == nil || h.SaleDays != 6 || h.From != "1992-06-15" || h.To != "1992-06-21" {
		t.Fatalf("hoà vốn: %+v", h)
	}
	nl, _, _ := tienKhoan(out.Profit, KhoanNguyenLieu)
	ban := h.PerDayVnd * h.SaleDays
	if lai := ban - nhanChia(nl, ban, out.Profit.RevenueVnd) - (out.Profit.ExpenseTotalVnd - nl); lai < -1000 || lai > 1000 {
		t.Errorf("bán %d một ngày thì lãi %d, phải bằng 0", h.PerDayVnd, lai)
	}
	if h.PerDayVnd != 574_412 || h.SoldPerDayVnd != 1_043_333 || h.KeptPercent != 94 || h.OrdersPerDay != 1 || h.LowestDay != (NgayKem{"1992-06-20", 970_000, 169}) {
		t.Errorf("hoà vốn: %+v", h)
	}
	if k := out.Costs; *k.Supplies.AmountVnd != 372_000 || *k.Wages.AmountVnd != 900_000 || *k.BothPercent != *k.Supplies.RevenuePercent+*k.Wages.RevenuePercent ||
		*k.OnePercentMonthVnd != 313_000 || len(k.Monthly) != 0 {
		t.Errorf("hai khoản nặng: %+v", k)
	}
	if p := out.Pace; p.Unit != "day" || len(p.Items) != 6 || p.Items[0].From != "1992-06-15" || p.LossDays != 0 || p.BestFrom == nil || *p.WorstFrom == *p.BestFrom {
		t.Errorf("nhịp lãi: %+v", p)
	}
	if out.Forecast.Status != UocHetKy || out.Forecast.RevenueVnd != nil {
		t.Errorf("kỳ đã xong thì không ước: %+v", out.Forecast)
	}
	if w := out.WhatIf; w.SaleDays != 6 || w.FixedVnd != 3_241_667 || w.SuppliesVnd != 372_000 || w.WorkerDayVnd == nil || *w.WorkerDayVnd != 150_000 || *w.MonthlyBillsVnd != 9_620_001 {
		t.Errorf("hệ số thử: %+v", w)
	}

	if out.BreakEvenWhy != HvBiet || out.Rules.MinCostPercent != PhanNgayCoChi {
		t.Errorf("vì sao có hoà vốn: %s %+v", out.BreakEvenWhy, out.Rules)
	}

	// A4: giữa tuần thì ước ba ngày còn lại theo cùng thứ; Chủ nhật nghỉ cả bốn tuần nên không tính là ngày còn bán.
	f := doc(17, 12, "week", "1992-06-17").Forecast
	if f.Status != UocDuoc || f.SoldVnd != 3_140_000 || f.SoldDays != 3 || f.RemainingDays != 3 || *f.PerDayVnd != 500_000 || *f.RevenueVnd != 4_640_000 ||
		f.WholePreviously == nil || f.WholePreviously.RevenueVnd != 3_000_000 || f.WholePreviously.Status != DaVuotTruoc || f.WholePreviously.NeededPerDayVnd != nil {
		t.Errorf("ước hết tuần: %+v %+v", f, f.WholePreviously)
	}
	// Chưa hết giờ bán thì hôm nay là ngày còn lại.
	if f = doc(17, 9, "week", "1992-06-17").Forecast; f.SoldTo != "1992-06-16" || f.SoldVnd != 2_140_000 || f.RemainingDays != 4 || *f.RevenueVnd != 4_140_000 {
		t.Errorf("đang bán: %+v", f)
	}
	// Đầu tháng 6 máy mới có ba tuần rưỡi: tháng trước không trọn nên không so.
	if f = doc(17, 12, "month", "1992-06-17").Forecast; f.Status != UocDuoc || f.WholePreviously != nil {
		t.Errorf("tháng trước chưa trọn: %+v", f)
	}
	if p := doc(21, 12, "month", "1992-06-21").Pace; p.Unit != "week" || len(p.Items) != 3 || p.Items[2].From != "1992-06-15" || p.Items[2].SaleDays != 6 || p.Items[2].RevenueVnd != 6_260_000 {
		t.Errorf("nhịp tuần: %+v", p)
	}
	n := doc(21, 12, "year", "1992-06-21")
	if n.Pace.Unit != "month" || len(n.Pace.Items) != 2 || len(n.Costs.Monthly) != 2 || n.Costs.Monthly[1].Month != "1992-06" {
		t.Errorf("nhịp tháng: %+v %+v", n.Pace, n.Costs)
	}

	// Tạm ứng vượt tiền công thì phần dư là tiền đưa trước, hai đường vẫn bằng nhau.
	runFixture(t, tx, `INSERT INTO staff_advance(worker_person_id,amount_vnd,paid_date,approver_person_id) SELECT w.id,1000000,'1992-06-20',o.id FROM person w, person o WHERE w.display_name='tky23 An' AND o.display_name='tky23 chủ'`)
	c = doc(21, 12, "week", "1992-06-21").Cash
	if s := buoc(c.Steps); s["advances_ahead"] != -300_000 || c.IncreaseVnd != 3_700_000 || buoc(c.Places)["own_money"] != -370_000 {
		t.Errorf("tạm ứng vượt: %+v", c)
	}
}

// Buổi sáng mới bán vài đơn: góc Bán hàng và Tài chính xét các ngày đã xong, không xét hôm nay.
func TestI054_GocKhongXetNgayDangBan(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	runFixture(t, tx, taiChinhFixture)
	doc := func(ngay, gio int) (NhinChung, TaiChinhKy) {
		t.Helper()
		moc := time.Date(1992, 6, ngay, gio, 0, 0, 0, loc).UTC()
		d := moc.In(loc).Format(time.DateOnly)
		b, e := docNhinChung(ctx, tx, moc, "week", d)
		if e != nil {
			t.Fatal(e)
		}
		c, e := docTaiChinh(ctx, tx, moc, "week", d)
		if e != nil {
			t.Fatal(e)
		}
		return b, c
	}
	// Thứ Hai đang bán: chưa ngày nào của tuần bán xong.
	b, c := doc(15, 7)
	if b.Angle != GocThieu || b.AngleBasis != (NenGoc{To: "1992-06-14"}) || c.Angle != GocThieu || c.AngleBasis != (NenGoc{To: "1992-06-14"}) {
		t.Errorf("ngày đầu tuần đang bán: %s %+v, %s %+v", b.Angle, b.AngleBasis, c.Angle, c.AngleBasis)
	}
	_, thuHai := doc(15, 12)
	// Sáng thứ Ba chỉ xét thứ Hai: 1.040.000 so với 500.000 của thứ Hai trước, dù số cả kỳ đã gồm hôm nay.
	b, c = doc(16, 7)
	if p := b.AngleBasis; b.Angle != GocOn || p.To != "1992-06-15" || p.Percent == nil || *p.Percent != 108 || *b.Change.RevenuePercent != 114 {
		t.Errorf("sáng thứ Ba: %s %+v, cả kỳ %d", b.Angle, p, *b.Change.RevenuePercent)
	}
	if p := c.AngleBasis; p.To != "1992-06-15" || p.Percent == nil || *p.Percent != *thuHai.Profit.ProfitPercent || c.Angle != thuHai.Angle || *p.Percent == *c.Profit.ProfitPercent {
		t.Errorf("lãi sáng thứ Ba: %s %+v; thứ Hai %s %d, cả kỳ %d", c.Angle, p, thuHai.Angle, *thuHai.Profit.ProfitPercent, *c.Profit.ProfitPercent)
	}
	// Còn khoản chưa trừ hay không cũng xét trên các ngày đã xong: hôm nay chưa ghi lượng dùng là chuyện thường, thứ Hai chưa ghi mới làm lãi cao hơn thật.
	xoaDung := func(ngay string) {
		t.Helper()
		runFixture(t, tx, `DELETE FROM supply_day_entry WHERE kind_code='used' AND entry_date='`+ngay+`' AND supply_item_id=(SELECT id FROM supply_item WHERE name='tky23 Gạo')`)
	}
	runFixture(t, tx, `SAVEPOINT du`)
	xoaDung("1992-06-16")
	if _, c = doc(16, 7); c.AngleBasis.MissingCosts {
		t.Errorf("chỉ hôm nay thiếu: %+v", c.AngleBasis)
	}
	xoaDung("1992-06-15")
	if _, c = doc(16, 7); !c.AngleBasis.MissingCosts {
		t.Errorf("thứ Hai thiếu lượng dùng: %+v", c.AngleBasis)
	}
	runFixture(t, tx, `ROLLBACK TO du`)
	// Bán xong thì nền là cả kỳ và đúng bằng số của khối.
	b, c = doc(16, 12)
	if b.AngleBasis.To != "1992-06-16" || *b.AngleBasis.Percent != *b.Change.RevenuePercent || *c.AngleBasis.Percent != *c.Profit.ProfitPercent {
		t.Errorf("bán xong: %+v %+v", b.AngleBasis, c.AngleBasis)
	}
	// Mùng 1 tháng 6 mới có ba Chủ nhật nên chưa biết đó có phải ngày nghỉ: các thứ khác đủ số cũng không ước cả kỳ.
	if _, c = doc(1, 12); c.Forecast.Status != UocChuaDu || c.Forecast.RemainingDays == 0 || c.Forecast.RevenueVnd != nil {
		t.Errorf("một thứ chưa đủ ngày: %+v", c.Forecast)
	}
	// Trưa thứ Bảy, Chủ nhật luôn nghỉ: không còn gì để ước, khác với thiếu số.
	if _, c = doc(20, 12); c.Forecast.Status != UocHetKy || c.Forecast.RevenueVnd != nil {
		t.Errorf("chỉ còn ngày nghỉ: %+v", c.Forecast)
	}
}

func TestQC14_SoSuatKhongDemMonLe(t *testing.T) {
	if n := soSuat([]MonKy{{Item: Item{Quantity: 7}, IsPortion: true}, {Item: Item{Quantity: 4}}, {Item: Item{Quantity: 2}, IsPortion: true}}); n != 9 {
		t.Errorf("số suất %d, cần 9", n)
	}
}

func TestQC14_UocChiKhiDuThu(t *testing.T) {
	nen, lai := []NgayKy{}, []DayProfit{}
	them := func(ngay string, don int64) {
		nen = append(nen, NgayKy{SaleDate: ngay, OrderCount: don, TotalVnd: don * 10})
		lai = append(lai, DayProfit{SaleDate: ngay, RevenueVnd: don * 10, ProfitVnd: don, Status: DaChot})
	}
	// Thứ Hai bán hai trong bốn tuần, thứ Ba ba, thứ Tư không lần nào, thứ Năm mới có ba tuần và không bán.
	for i, d := range []string{"1992-06-01", "1992-06-08", "1992-06-15", "1992-06-22"} {
		them(d, int64(min(i/2, 1)*5))
		x, _ := congNgay(d, 1)
		them(x, int64(min(i, 1)*(i+1)))
		x, _ = congNgay(d, 2)
		them(x, 0)
		if x, _ = congNgay(d, 3); i > 0 {
			them(x, 0)
		}
	}
	du, tt := gomTheoThu(nen, lai)
	if _, co := du[time.Monday]; co || tt != DaChot {
		t.Errorf("hai ngày mà đã ước: %+v", du)
	}
	if x := du[time.Tuesday]; x.n != 3 || x.ban != 90 || x.nghi {
		t.Errorf("thứ Ba: %+v", x)
	}
	if x := du[time.Wednesday]; !x.nghi || x.n != 4 {
		t.Errorf("thứ Tư nghỉ: %+v", x)
	}
	if _, co := du[time.Thursday]; co {
		t.Errorf("mới ba tuần thì chưa biết có phải ngày nghỉ: %+v", du)
	}
}

func TestQC14_HoaVonVaGioDu(t *testing.T) {
	for _, x := range [][5]int64{{1000, 1000, 10, 1, -1}, {1000, 1200, 10, 1, -1}, {0, 0, 10, 1, -1}, {1000, 400, 300, 0, -1}, {1000, 400, 300, 1, 500}, {1000, 400, 0, 2, 0}, {30_000_000_000, 10_000_000_000, 12_000_000_000, 300, 60_000_000}} {
		got, co := hoaVon(x[0], x[1], x[2], x[3])
		if co != (x[4] >= 0) || co && got != x[4] {
			t.Errorf("%v: %d %v", x, got, co)
		}
	}
	gio := []oGioKy{{ngay: "a", o: 0, so: 2}, {ngay: "a", o: 3, so: 6}, {ngay: "b", o: 5, so: 2}}
	for muc, muon := range map[int64]string{200: "06:30", 201: "08:00", 800: "08:00", 801: "09:00", 1000: "09:00", 1001: ""} {
		got := gioDuHoaVon(gio, 1000, muc)
		if (got == nil) != (muon == "") || got != nil && *got != muon {
			t.Errorf("mức %d: %v, muốn %q", muc, got, muon)
		}
	}
	if gioDuHoaVon(nil, 1000, 1) != nil {
		t.Error("không có đơn theo giờ mà vẫn nói giờ")
	}
}

// TKY-17: nguyên liệu và tiền công mới ghi vài ngày thì không nói mức hoà vốn, dù phép chia vẫn ra một con số.
func TestI054_HoaVonCanDuKhoanChi(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	runFixture(t, tx, taiChinhFixture)
	thu := func(ten, sql, why string, ngayThieu int64) {
		t.Helper()
		runFixture(t, tx, "SAVEPOINT thu")
		if sql != "" {
			runFixture(t, tx, sql)
		}
		out, e := docTaiChinh(ctx, tx, time.Date(1992, 6, 21, 12, 0, 0, 0, loc).UTC(), "week", "1992-06-21")
		if e != nil {
			t.Fatal(e)
		}
		if co := out.BreakEven != nil; out.BreakEvenWhy != why || co != (why == HvBiet) || co != (out.WhatIf != nil) {
			t.Errorf("%s: %s, hoà vốn %+v, phép thử %+v", ten, out.BreakEvenWhy, out.BreakEven, out.WhatIf)
		}
		var thieu int64
		for _, x := range out.Profit.Missing {
			if x.Code == KhoanCong {
				thieu = x.Days
			}
		}
		if thieu != ngayThieu || (ngayThieu > 0) != (out.Costs.Wages.Status == ConThieu) || (ngayThieu > 0 && out.Profit.Status != ConThieu) {
			t.Errorf("%s: tiền công thiếu %d ngày, cần %d; khoản %s, kỳ %s", ten, thieu, ngayThieu, out.Costs.Wages.Status, out.Profit.Status)
		}
		runFixture(t, tx, "ROLLBACK TO thu")
	}
	boCong := func(dk string) string {
		return `DELETE FROM wage_entry WHERE period_date='1992-06-20'; DELETE FROM attendance_day WHERE work_date BETWEEN '1992-06-15' AND '1992-06-21' AND ` + dk +
			`; INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) SELECT worker_person_id,'ngay',work_date,150000 FROM attendance_day WHERE work_date BETWEEN '1992-06-15' AND '1992-06-21'`
	}
	thu("đủ", "", HvBiet, 0)
	thu("chỉ có số tuần, không ai tick", "DELETE FROM attendance_day WHERE work_date BETWEEN '1992-06-15' AND '1992-06-21'", HvThieu, 0)
	boGao := func(tu string) string {
		return "UPDATE supply_day_entry SET entered_measure=0 WHERE kind_code='used' AND entry_date>='" + tu + "'"
	}
	thu("nguyên liệu hai trên sáu ngày", boGao("1992-06-17"), HvThieu, 0)
	thu("nguyên liệu ba trên sáu ngày", boGao("1992-06-18"), HvBiet, 0)
	thu("không ai tick công", boCong("true"), HvThieu, 6)
	thu("tiền công hai trên sáu ngày", boCong("work_date>'1992-06-16'"), HvThieu, 4)
	thu("tiền công ba trên sáu ngày", boCong("work_date>'1992-06-17'"), HvBiet, 3)
	thu("tiền nguyên liệu vượt tiền bán", `UPDATE expense SET amount_vnd=900000000 WHERE paid_date='1992-06-15' AND amount_vnd=300000`, HvDuoiTienN, 0)
}
