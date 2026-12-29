package tongket

// TKY-24 — tiền bán bằng đúng ba cách trả, phần từ két khớp sổ két, ngày không đếm đứng riêng, quý bằng tổng các tháng. Dùng lại dữ liệu tay của tai_chinh_ky_test.go.

import (
	"context"
	"encoding/json"
	"reflect"
	"slices"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

// 15/6 khớp, 16/6 thiếu 5.000, 17/6 đóng không đếm, 18/6 đối soát rồi mở lại, 19 và 20/6 chưa ai đóng.
const keToanFixture = `DO $$
DECLARE d date; k bigint; c bigint;
BEGIN
 FOR d IN SELECT unnest(ARRAY['1992-06-15','1992-06-16','1992-06-18']::date[]) LOOP
  INSERT INTO opening_float(sale_date) VALUES(d) RETURNING id INTO c;
  INSERT INTO opening_float_line(opening_float_id,denomination_vnd,amount_vnd) VALUES(c,1000,1000);
  INSERT INTO cash_count(sale_date) VALUES(d) RETURNING id INTO c;
  INSERT INTO cash_count_line(cash_count_id,denomination_vnd,amount_vnd) VALUES(c,1000,1000);
  INSERT INTO reconciled_day(sale_date,gap_vnd,gap_explanation) VALUES(d,CASE WHEN d='1992-06-16' THEN -5000 ELSE 0 END,CASE WHEN d='1992-06-16' THEN 'An thối thừa' END) RETURNING id INTO k;
 END LOOP;
 INSERT INTO reconciled_day_reopening(reconciled_day_id,sale_date,reason) VALUES(k,'1992-06-18','thử');
 INSERT INTO uncounted_day(sale_date,reason) VALUES('1992-06-17','thử');
END $$;`

func TestI021_KeToanKyKhopSoKet(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(ngay, gio int, period, date string) KeToanKy {
		t.Helper()
		out, e := docKeToan(ctx, tx, time.Date(1992, 6, ngay, gio, 0, 0, 0, loc).UTC(), period, date)
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	if rong := doc(21, 12, "week", "1992-06-21"); rong.Profit != nil || rong.Till.Days != 0 || rong.Received.CashPercent != nil || len(rong.Spent.Items) != 0 || len(rong.Year.Quarters) != 0 {
		t.Fatalf("chưa có số: %+v", rong)
	}
	runFixture(t, tx, taiChinhFixture)
	runFixture(t, tx, keToanFixture)
	out := doc(21, 12, "week", "1992-06-21")

	// A1: ba cách trả cộng lại đúng tiền bán trước hoàn; tiền giảm không phải tiền bán.
	r := out.Received
	if r.SalesVnd != 6_290_000 || r.CashVnd != 3_790_000 || r.TransferVnd != 2_400_000 || r.DebtVnd != 100_000 || r.RefundsVnd != 30_000 || r.SalesVnd-r.RefundsVnd != out.Profit.RevenueVnd {
		t.Errorf("khách trả bằng gì: %+v", r)
	}
	if r.BankInVnd != 2_530_000 || r.BankOutVnd != 80_000 || *r.CashPercent != 60 || *r.TransferPercent != 38 {
		t.Errorf("sao kê: %+v", r)
	}
	// A1: ngày không đếm đứng riêng; ngày mở lại là chưa xong.
	if k, want := out.Till, (KetKy{Days: 6, MatchedDays: 1, OffDays: 1, UncountedDays: 1, OpenDays: 3, AttentionDays: 4, GapVnd: -5000, Off: []NgayLech{{"1992-06-16", -5000}}, UncountedOn: []string{"1992-06-17"},
		OpenOn: []string{"1992-06-20", "1992-06-19", "1992-06-18"}}); !reflect.DeepEqual(k, want) {
		t.Errorf("két: %+v", k)
	}
	if doi := doc(20, 8, "week", "1992-06-20"); doi.Till.Days != 5 || doi.Received.SalesVnd != 6_290_000 {
		t.Errorf("hôm nay chưa hết giờ bán thì chưa xét két: %+v", doi.Till)
	}

	// A2: phần từ két bằng đúng hạng tử chi của sổ két, phần tiền riêng bằng đường thứ hai của phép lãi thành tiền.
	c, err := docTaiChinh(ctx, tx, time.Date(1992, 6, 21, 12, 0, 0, 0, loc).UTC(), "week", "1992-06-21")
	if err != nil {
		t.Fatal(err)
	}
	var soKet, theoNgay, riengNgay int64
	if err = tx.QueryRow(ctx, `SELECT (SELECT coalesce(sum(amount_vnd),0) FROM staff_advance WHERE paid_date BETWEEN '1992-06-15' AND '1992-06-21') + (SELECT coalesce(sum(amount_vnd),0) FROM holiday_bonus WHERE paid_date BETWEEN '1992-06-15' AND '1992-06-21')
	 + (SELECT coalesce(sum(e.amount_vnd),0) FROM expense e JOIN expense_category c ON c.id=e.expense_category_id WHERE c.paid_from_till AND NOT e.on_credit AND e.deleted_at IS NULL AND e.paid_date BETWEEN '1992-06-15' AND '1992-06-21')
	 + (SELECT coalesce(sum(amount_vnd),0) FROM supplier_payment WHERE paid_from_till AND deleted_at IS NULL AND paid_date BETWEEN '1992-06-15' AND '1992-06-21')`).Scan(&soKet); err != nil {
		t.Fatal(err)
	}
	for _, x := range out.Days {
		theoNgay += x.TillVnd
		riengNgay += x.OwnVnd
	}
	// Tệp đưa kế toán: tiền riêng từng ngày không gồm tiền công (700.000 còn phải trả An) và không có công của chủ quán.
	if riengNgay != 370_000 || riengNgay != out.Spent.OwnVnd-700_000 {
		t.Errorf("tiền riêng cộng từng ngày: %d, cả kỳ %d", riengNgay, out.Spent.OwnVnd)
	}
	if out.Spent.TillVnd != 1_220_000 || soKet != out.Spent.TillVnd || theoNgay != soKet || out.Spent.OwnVnd != -buoc(c.Cash.Places)["own_money"] || out.Spent.TotalVnd != 2_290_000 {
		t.Errorf("tiền đã chi ra: %+v, sổ két %d, cộng ngày %d", out.Spent, soKet, theoNgay)
	}
	for _, x := range out.Spent.Items {
		if x.Name != nil && *x.Name == "tky23 Công chủ" {
			t.Error("công của chủ quán không phải tiền đã chi ra")
		}
	}
	no := "1992-06-16"
	if got, want := out.Open, (ConLaiKy{AsOf: "1992-06-21", CustomerDebtVnd: 40_000, CustomerDebts: 1, OldestDebtDate: &no, PrepaidVnd: 70_000, PrepaidOrders: 1, SupplierDebtVnd: 220_000, AdvancesVnd: 200_000}); !reflect.DeepEqual(got, want) {
		t.Errorf("còn phải thu, phải trả: %+v", got)
	}
	if cu := doc(17, 12, "week", "1992-06-17").Open; cu.CustomerDebtVnd != 100_000 || cu.PrepaidVnd != 200_000 || cu.SupplierDebtVnd != 0 {
		t.Errorf("tính tới hết 17/6: %+v", cu)
	}

	// A3: quý bằng tổng các tháng, tháng bằng tổng các ngày; quý thiếu đầu hay chưa hết đều nói ra.
	q := out.Year.Quarters
	if out.Year.Year != 1992 || len(q) != 1 || q[0].Quarter != 2 || q[0].From != "1992-05-11" || q[0].To != "1992-06-21" || !q[0].LateStart || !q[0].Running || q[0].RevenueVnd != 21_260_000 || out.Year.RevenueVnd != 21_260_000 {
		t.Fatalf("quý: %+v", out.Year)
	}
	if !reflect.DeepEqual(q[0].Months, []ThangThu{{"1992-05", 9_000_000}, {"1992-06", 12_260_000}}) {
		t.Errorf("tháng: %+v", q[0].Months)
	}
	if het := doc(30, 12, "month", "1992-06-10").Year.Quarters[0]; het.RevenueVnd != 21_260_000 || !het.Running {
		t.Errorf("ngày cuối quý còn đang chạy: %+v", het)
	}
	if len(out.Days) != 7 || !slices.IsSortedFunc(out.Days, func(a, b NgayKeToan) int { return strings.Compare(a.SaleDate, b.SaleDate) }) || out.Days[6].TillStatus != KetChuaXong || out.Days[2].GapVnd != nil {
		t.Errorf("từng ngày: %+v", out.Days)
	}
	raw, _ := json.Marshal(out)
	for _, cam := range []string{"tky23 An", "An thối", "person", "debtor", "tax"} {
		if strings.Contains(string(raw), cam) {
			t.Errorf("phản hồi có %q", cam)
		}
	}
}
