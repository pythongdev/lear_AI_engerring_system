package tongket

// TQ-08 — test viết trước (Claude Code, 2026-12-03), thiết kế docs/decisions.md ADR-149 điểm 9 và phần Sửa đổi 2026-12-03.
// Hợp đồng với người thi công: kiểu NgayNguoiLam, DeXuat, DeXuatParams; hàm thuần deXuat; repository.docNgayNguoiLam.

import (
	"context"
	"encoding/json"
	"reflect"
	"strings"
	"testing"
)

func i32(v int32) *int32 { return &v }

func kenhSo(ts, dl, pu, ph int64) []KenhDoanhThu {
	return []KenhDoanhThu{{GroupCode: "table_session", TotalVnd: ts}, {GroupCode: "delivery", TotalVnd: dl}, {GroupCode: "pickup", TotalVnd: pu}, {GroupCode: "phone_preorder", TotalVnd: ph}}
}

func soKy(total int64, ch []KenhDoanhThu) KySo {
	var s KySo
	s.Revenue.TotalVnd = total
	s.ByChannel = ch
	return s
}

func thuKy(id int64, daysLeft *string, target int32) NguyenLieuKy {
	var n NguyenLieuKy
	n.SupplyItemID = id
	n.UsageEstimate.DaysLeft = daysLeft
	n.TargetDays = target
	return n
}

// Mỗi luật một ca bật, một ca không bật; thứ tự R1→R6; mỗi luật nhiều nhất một mục (ADR-149 điểm 9).
func TestQC14_SauLuatDeXuatBatDungNguong(t *testing.T) {
	var ky KyTongKet
	ky.Code, ky.From, ky.To = "week", "2193-04-01", "2193-04-03"

	cur := soKy(900, kenhSo(100, 800, 801, 0))     // R1: giảm đúng 10% ⇒ bật
	prev := soKy(1000, kenhSo(500, 1000, 1000, 0)) // R2: bàn −80%, giao −20% bật; mang đi −19,9% không; gọi trước kỳ trước 0 không
	supply := []NguyenLieuKy{
		thuKy(7, sp("2.9"), 3), // R3 bật
		thuKy(8, sp("3"), 3),   // bằng thì không
		thuKy(9, nil, 3),       // chưa ước tính được thì không đoán
	}
	ngay := []NgayNguoiLam{
		{SaleDate: "2193-04-01", MinimumWorkers: i32(3), DeclaredWorkers: i32(2)}, // R4 bật
		{SaleDate: "2193-04-02", MinimumWorkers: i32(3), DeclaredWorkers: nil},    // chưa ai khai ⇒ không đoán là thiếu
		{SaleDate: "2193-04-03", MinimumWorkers: nil, DeclaredWorkers: i32(5)},    // R5 bật
	}
	unrec := []string{"2193-04-01", "2193-04-03"} // R6: chỉ ngày trước hôm nay (To)

	got, err := deXuat(ky, cur, prev, supply, ngay, unrec)
	if err != nil {
		t.Fatal(err)
	}
	none := []string{}
	want := []DeXuat{
		{RuleCode: "R1", Params: DeXuatParams{GroupCodes: none, SupplyItemIDs: []int64{}, Dates: none}},
		{RuleCode: "R2", Params: DeXuatParams{GroupCodes: []string{"table_session", "delivery"}, SupplyItemIDs: []int64{}, Dates: none}},
		{RuleCode: "R3", Params: DeXuatParams{GroupCodes: none, SupplyItemIDs: []int64{7}, Dates: none}},
		{RuleCode: "R4", Params: DeXuatParams{GroupCodes: none, SupplyItemIDs: []int64{}, Dates: []string{"2193-04-01"}}},
		{RuleCode: "R5", Params: DeXuatParams{GroupCodes: none, SupplyItemIDs: []int64{}, Dates: []string{"2193-04-03"}}},
		{RuleCode: "R6", Params: DeXuatParams{GroupCodes: none, SupplyItemIDs: []int64{}, Dates: []string{"2193-04-01"}}},
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("có  %+v\ncần %+v", got, want)
	}

	// Ca không bật của từng luật cùng lúc: kết quả là mảng rỗng, không phải nil.
	cur = soKy(901, kenhSo(0, 801, 0, 7))
	prev = soKy(1000, kenhSo(0, 1000, 0, 0))
	supply = []NguyenLieuKy{thuKy(8, sp("3"), 3), thuKy(9, nil, 3)}
	ngay = []NgayNguoiLam{
		{SaleDate: "2193-04-01", MinimumWorkers: i32(3), DeclaredWorkers: i32(3)},
		{SaleDate: "2193-04-02", MinimumWorkers: i32(3), DeclaredWorkers: nil},
		{SaleDate: "2193-04-03", MinimumWorkers: i32(2), DeclaredWorkers: i32(4)},
	}
	got, err = deXuat(ky, cur, prev, supply, ngay, []string{"2193-04-03"})
	if err != nil {
		t.Fatal(err)
	}
	if got == nil || len(got) != 0 {
		t.Fatalf("không luật nào bật thì trả mảng rỗng, có %#v", got)
	}

	// Kỳ trước bằng 0: không chia, không bật R1, R2.
	got, err = deXuat(ky, soKy(0, kenhSo(0, 0, 0, 0)), soKy(0, kenhSo(0, 0, 0, 0)), nil, nil, nil)
	if err != nil || len(got) != 0 {
		t.Fatalf("kỳ trước 0: cần rỗng, có %#v %v", got, err)
	}

	// Số ngày còn dùng không đọc được là lỗi, không đoán.
	if _, err = deXuat(ky, cur, prev, []NguyenLieuKy{thuKy(1, sp("x"), 3)}, nil, nil); err == nil {
		t.Fatal("days_left không đọc được phải là lỗi")
	}
}

// Không luật nào mang tên hay id người (§8.6 T-182, ADR-149 điểm 9).
func TestQC14_DeXuatKhongNhacNguoi(t *testing.T) {
	b, err := json.Marshal(DeXuat{RuleCode: "R4", Params: DeXuatParams{GroupCodes: []string{}, SupplyItemIDs: []int64{}, Dates: []string{}}})
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(b), "person") || strings.Contains(string(b), "name") {
		t.Fatalf("đề xuất không được mang người: %s", b)
	}
	if string(b) != `{"rule_code":"R4","params":{"group_codes":[],"supply_item_ids":[],"dates":[]}}` {
		t.Fatalf("hình JSON đề xuất: %s", b)
	}
}

const tq08Fixture = `
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE chu bigint;
BEGIN
 INSERT INTO person(display_name,is_owner) VALUES('test-tq08-chu',true) RETURNING id INTO chu;
 PERFORM set_config('shop.actor_person_id',chu::text,true);
 INSERT INTO daily_minimum(sale_date,minimum_banh,minimum_workers) VALUES('2193-05-01',100,3),('2193-05-02',80,2);
 -- 05-01: khai gần nhất theo created_at là 10:00 (2 người), dù dòng 09:00 chèn sau mang id lớn hơn.
 INSERT INTO workers_present_declaration(sale_date,worker_count,created_at) VALUES
  ('2193-05-01',4,'2193-05-01 08:00+07'),('2193-05-01',2,'2193-05-01 10:00+07'),('2193-05-01',5,'2193-05-01 09:00+07'),
  ('2193-05-03',3,'2193-05-03 08:00+07'),('2193-05-04',1,'2193-05-04 08:00+07');
 -- 05-03: hai khai cùng mốc ⇒ id lớn hơn thắng.
 INSERT INTO workers_present_declaration(sale_date,worker_count,created_at) VALUES('2193-05-03',6,'2193-05-03 08:00+07');
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`

// Mỗi ngày trong khoảng một dòng: số tối thiểu (nếu có) và số khai gần nhất (nếu có); chỉ đọc.
func TestQC14_NgayNguoiLamMoiNgayMotDong(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, tq08Fixture)
	rows, err := newRepository(tx).docNgayNguoiLam(context.Background(), "2193-05-01", "2193-05-03")
	if err != nil {
		t.Fatal(err)
	}
	want := []NgayNguoiLam{
		{SaleDate: "2193-05-01", MinimumWorkers: i32(3), DeclaredWorkers: i32(2)},
		{SaleDate: "2193-05-02", MinimumWorkers: i32(2), DeclaredWorkers: nil},
		{SaleDate: "2193-05-03", MinimumWorkers: nil, DeclaredWorkers: i32(6)},
	}
	if !reflect.DeepEqual(rows, want) {
		t.Fatalf("có %+v\ncần %+v", fmtNgay(rows), fmtNgay(want))
	}
}

func fmtNgay(rows []NgayNguoiLam) []string {
	out := make([]string, 0, len(rows))
	for _, r := range rows {
		s := r.SaleDate
		for _, p := range []*int32{r.MinimumWorkers, r.DeclaredWorkers} {
			if p == nil {
				s += " nil"
			} else {
				s += " " + string(rune('0'+*p))
			}
		}
		out = append(out, s)
	}
	return out
}
