package tongket

// TQ-05 — test viết trước (Claude Code, 2026-12-02), thiết kế docs/decisions.md ADR-149 điểm 6–8.
// Hợp đồng với người thi công: hằng macDinhSoNgayMuonDu, hàm thuần goiYMua, repository.docSoNguyenLieuKy, kiểu SoNguyenLieuKy.

import (
	"context"
	"testing"
)

func i64(v int64) *int64 { return &v }

// Gợi ý mua tính lúc đọc từ số đã có, không cất (I-025 Sửa 2026-12-01; ADR-149 điểm 8).
func TestI025_GoiYMuaTinhLucDoc(t *testing.T) {
	if macDinhSoNgayMuonDu != 3 {
		t.Fatalf("mặc định số ngày muốn đủ phải 3 (U-127), có %d", macDinhSoNgayMuonDu)
	}
	cases := []struct {
		ten           string
		balance, used string
		days, target  int32
		price         *int64
		wantQty       *string
		wantCost      *int64
	}{
		{"mức 3/ngày × 3 − 2", "2", "21", 7, 3, i64(3000), sp("7"), i64(21000)},
		{"làm tròn lên một chữ số", "1.25", "2", 3, 3, i64(25000), sp("0.8"), i64(20000)},
		{"một phần ba làm tròn lên", "0", "1", 3, 2, nil, sp("0.7"), nil},
		{"đủ rồi thì 0", "10", "7", 7, 3, i64(5000), sp("0"), i64(0)},
		{"sổ âm coi như 0", "-2", "7", 7, 3, i64(1000), sp("3"), i64(3000)},
		{"tiền làm tròn nửa lên", "0", "7", 10, 1, i64(12345), sp("0.7"), i64(8642)},
		{"chưa có ngày dùng", "5", "0", 0, 3, i64(1000), nil, nil},
		{"mức dùng 0", "5", "0", 4, 3, i64(1000), nil, nil},
	}
	for _, c := range cases {
		qty, cost, err := goiYMua(c.balance, c.used, c.days, c.target, c.price)
		if err != nil {
			t.Fatalf("%s: %v", c.ten, err)
		}
		if !eqS(qty, c.wantQty) || !eqI(cost, c.wantCost) {
			t.Fatalf("%s: có (%v, %v), cần (%v, %v)", c.ten, deref(qty), derefI(cost), deref(c.wantQty), derefI(c.wantCost))
		}
	}
	if _, _, err := goiYMua("x", "1", 1, 3, nil); err == nil {
		t.Fatal("số còn không đọc được phải là lỗi, không đoán")
	}
}

const tq05Fixture = `
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE chu bigint; trung bigint; gao bigint; ngung bigint; cat bigint; item bigint;
BEGIN
 INSERT INTO person(display_name,is_owner) VALUES('test-tq05-chu',true) RETURNING id INTO chu;
 PERFORM set_config('shop.actor_person_id',chu::text,true);
 PERFORM set_config('shop.revision_reason','test-tq05',true);
 INSERT INTO supply_item(name,target_days) VALUES('test-tq05 trứng',5) RETURNING id INTO trung;
 INSERT INTO supply_item(name) VALUES('test-tq05 gạo') RETURNING id INTO gao;
 INSERT INTO supply_item(name,deleted_at,deleted_by_person_id) VALUES('test-tq05 ngừng',now(),chu) RETURNING id INTO ngung;
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES
  (trung,'2193-03-01','purchased',30),(trung,'2193-03-05','purchased',40),(trung,'2193-03-09','purchased',0),
  (trung,'2193-03-02','used',5),(trung,'2193-03-03','used',6.5),(trung,'2193-03-10','used',7),
  (gao,'2193-02-20','purchased',10);
 INSERT INTO expense_category(name,paid_from_till,tracks_supply) VALUES('test-tq05 nguyên liệu',false,true) RETURNING id INTO cat;
 INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(cat,'test-tq05 trứng',true,trung) RETURNING id INTO item;
 -- 03-01: 90000 / 30. 03-05 (muộn nhất có cả hai): (60000 + 40020) / 40 = 2500,5 → 2501; khoản đã xoá không tính.
 -- 03-08: có tiền mà không có con số mua vào; 03-09: con số mua vào 0 — cả hai bỏ qua.
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES
  (cat,item,90000,'2193-03-01','2193-03-01'),(cat,item,60000,'2193-03-05','2193-03-05'),(cat,item,40020,'2193-03-06','2193-03-05'),
  (cat,item,77000,'2193-03-08','2193-03-08'),(cat,item,55000,'2193-03-09','2193-03-09');
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date,deleted_at,deleted_by_person_id)
  VALUES(cat,item,999999,'2193-03-05','2193-03-05',now(),chu);
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`

// Số theo kỳ của sổ: tổng trong khoảng, số ngày muốn đủ đã đặt, giá mua gần nhất; thứ đã ngừng không có mặt.
func TestI026_SoNguyenLieuKyVaGiaMuaGanNhat(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, tq05Fixture)
	rows, err := newRepository(tx).docSoNguyenLieuKy(context.Background(), "2193-03-01", "2193-03-07")
	if err != nil {
		t.Fatal(err)
	}
	byName := map[string]SoNguyenLieuKy{}
	var ids []int64
	for _, r := range rows {
		byName[r.Name] = r
		ids = append(ids, r.SupplyItemID)
	}
	for i := 1; i < len(ids); i++ {
		if ids[i-1] >= ids[i] {
			t.Fatalf("phải xếp theo supply_item_id tăng dần: %v", ids)
		}
	}
	if _, ok := byName["test-tq05 ngừng"]; ok {
		t.Fatal("thứ đã ngừng dùng không vào tổng kết kỳ")
	}
	tr, ok := byName["test-tq05 trứng"]
	if !ok {
		t.Fatalf("thiếu trứng: %+v", rows)
	}
	if tr.Purchased != "70" || tr.Used != "11.5" {
		t.Fatalf("trứng trong khoảng: nhập 70, dùng 11.5; có %s/%s", tr.Purchased, tr.Used)
	}
	if tr.TargetDays == nil || *tr.TargetDays != 5 {
		t.Fatalf("trứng đặt 5 ngày, có %v", tr.TargetDays)
	}
	if !eqI(tr.UnitPriceVnd, i64(2501)) {
		t.Fatalf("giá mua gần nhất của trứng phải 2501, có %v", derefI(tr.UnitPriceVnd))
	}
	g := byName["test-tq05 gạo"]
	if g.Purchased != "0" || g.Used != "0" || g.TargetDays != nil || g.UnitPriceVnd != nil {
		t.Fatalf("gạo: không số trong khoảng, chưa đặt ngày, chưa có giá; có %+v", g)
	}
	// Đọc không ghi gì vào sổ (I-025).
	var n int
	if err = tx.QueryRow(context.Background(), `SELECT count(*) FROM supply_day_entry e JOIN supply_item i ON i.id = e.supply_item_id WHERE i.name LIKE 'test-tq05%'`).Scan(&n); err != nil {
		t.Fatal(err)
	}
	if n != 7 {
		t.Fatalf("đọc tổng kết không được sinh con số sổ: còn %d dòng, cần 7", n)
	}
}

func sp(s string) *string { return &s }
func eqS(a, b *string) bool {
	return (a == nil && b == nil) || (a != nil && b != nil && *a == *b)
}
func eqI(a, b *int64) bool {
	return (a == nil && b == nil) || (a != nil && b != nil && *a == *b)
}
func deref(p *string) any {
	if p == nil {
		return nil
	}
	return *p
}
func derefI(p *int64) any {
	if p == nil {
		return nil
	}
	return *p
}
