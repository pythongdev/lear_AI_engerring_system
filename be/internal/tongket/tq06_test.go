package tongket

// TQ-06 — test viết trước (Claude Code, 2026-12-01), thiết kế docs/decisions.md ADR-149 điểm 5.
// Hợp đồng với người thi công: KySo thêm Staff []NguoiKy, People, WorkDays, RevenuePerWorkDayVnd, OrdersPerPerson,
// do repository.docKhoang trả đủ.

import (
	"encoding/json"
	"sort"
	"testing"
)

const tq06Fixture = `
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE a bigint; b bigint; huy bigint;
BEGIN
 INSERT INTO person(display_name) VALUES('test-tq06-a') RETURNING id INTO a;
 INSERT INTO person(display_name) VALUES('test-tq06-b') RETURNING id INTO b;
 INSERT INTO person(display_name,is_owner) VALUES('test-tq06-chu',true) RETURNING id INTO huy;
 INSERT INTO attendance_day(worker_person_id,work_date) VALUES(a,'2191-01-07'),(a,'2191-01-08'),(b,'2191-01-08');
 -- Ô đã huỷ không là ngày công; ô ngoài khoảng không tính.
 INSERT INTO attendance_day(worker_person_id,work_date,cancelled_at,cancelled_by_person_id,cancel_note)
 VALUES(a,'2191-01-09',now(),huy,'test-tq06-huy');
 INSERT INTO attendance_day(worker_person_id,work_date) VALUES(a,'2191-01-14');
 PERFORM pg_temp.t_bill('2191-01-07',10000);
 PERFORM pg_temp.t_bill('2191-01-08',5001,'delivery');
 PERFORM pg_temp.t_bill('2191-01-09',2000,'phone_preorder');
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`

func nguoiTheoTen(t *testing.T, so KySo) map[string]NguoiKy {
	t.Helper()
	out := map[string]NguoiKy{}
	for _, s := range so.Staff {
		out[s.DisplayName] = s
	}
	return out
}

// Ngày công = ô chấm công chưa huỷ trong khoảng (I-027: ô tick nhầm được huỷ, không biến mất).
func TestI027_NgayCongKyBoOHuyVaNgoaiKhoang(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, tq06Fixture)
	so := readKhoang(t, newRepository(tx), "2191-01-05", "2191-01-11")
	n := nguoiTheoTen(t, so)
	a, b := n["test-tq06-a"], n["test-tq06-b"]
	if a.WorkDays != 2 || !a.Worked || b.WorkDays != 1 || !b.Worked {
		t.Fatalf("ngày công sai: a=%+v b=%+v", a, b)
	}
	if so.People != 2 || so.WorkDays != 3 {
		t.Fatalf("tổng người/ngày công sai: people=%d work_days=%d", so.People, so.WorkDays)
	}
	if !sort.SliceIsSorted(so.Staff, func(i, j int) bool { return so.Staff[i].PersonID < so.Staff[j].PersonID }) {
		t.Fatal("người làm phải xếp theo person_id")
	}
	// Một ngày trong khoảng: cùng số với tổng kết một ngày.
	one := readKhoang(t, newRepository(tx), "2191-01-08", "2191-01-08")
	if one.People != 2 || one.WorkDays != 2 {
		t.Fatalf("một ngày: people=%d work_days=%d", one.People, one.WorkDays)
	}
}

// Hiệu quả: doanh thu / ngày công làm tròn xuống tới đồng; đơn / người làm tròn xuống một chữ số thập phân; mẫu 0 ⇒ null.
func TestI014_HieuQuaKyChiaVaMauSoKhong(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, tq06Fixture)
	so := readKhoang(t, newRepository(tx), "2191-01-05", "2191-01-11")
	if so.Revenue.TotalVnd != 17001 || so.OrderCount != 3 {
		t.Fatalf("dữ liệu nền sai: %+v order_count=%d", so.Revenue, so.OrderCount)
	}
	if so.RevenuePerWorkDayVnd == nil || *so.RevenuePerWorkDayVnd != 5667 {
		t.Fatalf("17001 ÷ 3 ngày công làm tròn xuống phải 5667, có %v", so.RevenuePerWorkDayVnd)
	}
	if so.OrdersPerPerson == nil || *so.OrdersPerPerson != "1.5" {
		t.Fatalf("3 đơn ÷ 2 người phải \"1.5\", có %v", so.OrdersPerPerson)
	}
	empty := readKhoang(t, newRepository(tx), "2192-01-01", "2192-01-31")
	if empty.People != 0 || empty.WorkDays != 0 || empty.RevenuePerWorkDayVnd != nil || empty.OrdersPerPerson != nil {
		t.Fatalf("kỳ không ngày công phải 0 và null: %+v", empty)
	}
	raw, _ := json.Marshal(empty)
	var m map[string]json.RawMessage
	_ = json.Unmarshal(raw, &m)
	for _, k := range []string{"people", "work_days", "revenue_per_work_day_vnd", "orders_per_person", "staff"} {
		if _, ok := m[k]; !ok {
			t.Fatalf("thiếu trường %s: %s", k, raw)
		}
	}
	if string(m["revenue_per_work_day_vnd"]) != "null" || string(m["orders_per_person"]) != "null" || string(m["staff"]) != "[]" {
		t.Fatalf("kỳ rỗng: null cho phép chia, [] cho staff: %s", raw)
	}
}

// Không điểm, không hạng (shop-facts §8.6 T-182): mỗi dòng người đúng tám trường đếm.
func TestQC14_NguoiKyChiDemKhongDiemKhongHang(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, tq06Fixture)
	so := readKhoang(t, newRepository(tx), "2191-01-05", "2191-01-11")
	raw, _ := json.Marshal(so.Staff)
	var rows []map[string]json.RawMessage
	if err := json.Unmarshal(raw, &rows); err != nil || len(rows) == 0 {
		t.Fatalf("staff rỗng hoặc hỏng: %s", raw)
	}
	want := []string{"cancellations", "counter_orders", "deliveries", "display_name", "person_id", "refunds", "work_days", "worked"}
	for _, row := range rows {
		got := make([]string, 0, len(row))
		for k := range row {
			got = append(got, k)
		}
		sort.Strings(got)
		if len(got) != len(want) {
			t.Fatalf("dòng người phải đúng %v, có %v", want, got)
		}
		for i := range want {
			if got[i] != want[i] {
				t.Fatalf("dòng người phải đúng %v, có %v", want, got)
			}
		}
	}
}
