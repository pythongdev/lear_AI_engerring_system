package tongket

import (
	"banhcuon/be/internal/testhelper"
	"context"
	_ "embed"
	"encoding/json"
	"github.com/jackc/pgx/v5"
	"testing"
)

//go:embed testdata/summary.sql
var revenueFixture string

//go:embed testdata/best_staff.sql
var bestStaffFixture string

func fixtureTx(t *testing.T) pgx.Tx {
	t.Helper()
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { conn.Close(ctx) })
	tx, err := conn.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { tx.Rollback(ctx) })
	if _, err = tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),set_config('TimeZone',$1,true)`, testhelper.ShopTZ(t)); err != nil {
		t.Fatal(err)
	}
	return tx
}
func runFixture(t *testing.T, tx pgx.Tx, sql string) {
	t.Helper()
	if _, err := tx.Exec(context.Background(), sql); err != nil {
		t.Fatal(err)
	}
}
func readSummary(t *testing.T, tx pgx.Tx, day string) Summary {
	t.Helper()
	out, err := newRepository(tx).doc(context.Background(), day)
	if err != nil {
		t.Fatal(err)
	}
	return out
}
func assertRevenue(t *testing.T, got Revenue, table, alone, refunds int64) {
	t.Helper()
	if got.TableSessionVnd != table || got.StandaloneVnd != alone || got.RefundsVnd != refunds || got.TotalVnd != table+alone-refunds {
		t.Fatalf("sai doanh thu: %+v; cần %d + %d - %d", got, table, alone, refunds)
	}
}
func TestI014_HaiNguonVaBaKenhMangDi(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	assertRevenue(t, readSummary(t, tx, "2186-01-01").Revenue, 10000, 9000, 0)
}
func TestI014_NoNgayDThuNgaySauKhongTang(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	assertRevenue(t, readSummary(t, tx, "2186-02-01").Revenue, 7000, 0, 0)
	assertRevenue(t, readSummary(t, tx, "2186-02-02").Revenue, 0, 0, 0)
}
func TestI014_BanThuHaiHoanThuTu(t *testing.T) {
	tx := fixtureTx(t)
	// So chênh với dữ liệu có sẵn của các package khác trong be-check.
	mon := readSummary(t, tx, "2186-03-06").Revenue
	wed := readSummary(t, tx, "2186-03-08").Revenue
	runFixture(t, tx, revenueFixture)
	a := readSummary(t, tx, "2186-03-06").Revenue
	b := readSummary(t, tx, "2186-03-08").Revenue
	assertRevenue(t, a, mon.TableSessionVnd, mon.StandaloneVnd+11000, mon.RefundsVnd)
	assertRevenue(t, b, wed.TableSessionVnd, wed.StandaloneVnd, wed.RefundsVnd+2500)
	if a.TotalVnd-mon.TotalVnd != 11000 || b.TotalVnd-wed.TotalVnd != -2500 {
		t.Fatal("hoàn phải trừ đúng ngày hoàn")
	}
}
func TestI014_TraTruocVaTraLaiKhongLaDoanhThu(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	assertRevenue(t, readSummary(t, tx, "2186-04-01").Revenue, 0, 0, 0)
	assertRevenue(t, readSummary(t, tx, "2186-04-02").Revenue, 0, 6000, 0)
}
func TestQC14_BanChayComboSuatConHuyChuaHoaDonVaThuTu(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, bestStaffFixture)
	out := readSummary(t, tx, "2186-05-01")
	if len(out.BestSellers.Items) != 3 || len(out.BestSellers.Combos) != 3 {
		t.Fatalf("sai tập: %+v", out.BestSellers)
	}
	for i, want := range []int64{8, 3, 3} {
		if out.BestSellers.Items[i].Quantity != want {
			t.Fatalf("suất con không nhân cha: %+v", out.BestSellers)
		}
	}
	for i, want := range []int64{4, 2, 2} {
		if out.BestSellers.Combos[i].Quantity != want {
			t.Fatalf("combo riêng: %+v", out.BestSellers)
		}
	}
	if out.BestSellers.Items[1].MenuItemID >= out.BestSellers.Items[2].MenuItemID || out.BestSellers.Combos[1].MenuComboID >= out.BestSellers.Combos[2].MenuComboID {
		t.Fatal("hoà số lượng phải mã tăng")
	}
	if out.BestSellers.Items[0].Name != "test-current-item" || out.BestSellers.Combos[0].Name != "test-current-combo" {
		t.Fatal("phải đọc tên hiện hành")
	}
}
func TestQC14_StaffBayTruongKhoangTrucVaNguoiBam(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, bestStaffFixture)
	out := readSummary(t, tx, "2186-05-02")
	if len(out.Staff) != 2 {
		t.Fatalf("người toàn 0 không xuất hiện: %+v", out.Staff)
	}
	a, b := out.Staff[0], out.Staff[1]
	if a.PersonID >= b.PersonID || a.DisplayName != "test-worker-a" || !a.Worked || a.CounterOrders != 2 || a.Deliveries != 1 || a.Cancellations != 1 || a.Refunds != 2 {
		t.Fatalf("người a: %+v", a)
	}
	if b.DisplayName != "test-worker-b" || b.Worked || b.CounterOrders != 2 || b.Deliveries != 0 || b.Cancellations != 0 || b.Refunds != 0 {
		t.Fatalf("người b: %+v", b)
	}
	raw, err := json.Marshal(out.Staff)
	if err != nil {
		t.Fatal(err)
	}
	var rows []map[string]json.RawMessage
	if err = json.Unmarshal(raw, &rows); err != nil {
		t.Fatal(err)
	}
	for _, row := range rows {
		if len(row) != 7 {
			t.Fatalf("thêm trường ngoài hợp đồng: %s", raw)
		}
		for _, key := range []string{"person_id", "display_name", "worked", "counter_orders", "deliveries", "cancellations", "refunds"} {
			if _, ok := row[key]; !ok {
				t.Fatalf("thiếu %s", key)
			}
		}
	}
}

// VDB-13 (ADR-192 điểm 8): đơn quầy chuyển vào bàn không tính vào số đơn huỷ của người bấm, và là một đơn chứ không phải hai; huỷ thường vẫn tính.
func TestQC14_StaffHuyKhongDemDonVaoBan(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, `
DO $$
DECLARE p bigint; o bigint; moi bigint; s bigint; b bigint; vao boolean;
BEGIN
 INSERT INTO person(display_name) VALUES ('test-vdb13-vao-ban') RETURNING id INTO p;
 UPDATE counter_duty SET ended_at=greatest(now(),started_at+interval '1 second') WHERE ended_at IS NULL;
 INSERT INTO counter_duty(person_id,started_at,ended_at) VALUES (p,'2186-06-05T07:00+07','2186-06-05T10:00+07');
 INSERT INTO dining_table(label) VALUES ('test-vdb13 bàn') RETURNING id INTO b;
 INSERT INTO table_session(status) VALUES ('serving') RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id) VALUES (s,b);
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 VALUES ('staff_pos','confirmed',s,b,gen_random_uuid()::text,'2186-06-05 09:00') RETURNING id INTO moi;
 FOREACH vao IN ARRAY ARRAY[true, false] LOOP
  o := pg_temp.t_order('2186-06-05','pickup','cancelled');
  IF vao THEN INSERT INTO sales_order_seating(from_sales_order_id,to_sales_order_id,person_id) VALUES (o,moi,p); END IF;
  INSERT INTO record_revision(target_table_code,target_row,before_image,after_image,reason,person_id,revised_at)
  VALUES ('sales_order',o,jsonb_build_object('id',o,'status','in_progress'),jsonb_build_object('id',o,'status','cancelled'),'test-vdb13',p,'2186-06-05 09:00');
 END LOOP;
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`)
	var huy, dungQuay int64
	for _, staff := range readSummary(t, tx, "2186-06-05").Staff {
		if staff.DisplayName == "test-vdb13-vao-ban" {
			huy += staff.Cancellations
			dungQuay += staff.CounterOrders
		}
	}
	if huy != 1 {
		t.Fatalf("một đơn vào bàn, một đơn huỷ thường mà đếm %d lần huỷ", huy)
	}
	if dungQuay != 2 {
		t.Fatalf("hai đơn khách đặt, một đơn chuyển vào bàn, mà đếm %d đơn lúc đứng quầy", dungQuay)
	}
}

func TestQC14_StaffHuyDonRanhNgayVet(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	// T-340: timestamptz không ghi offset lấy múi giờ của fixtureTx.
	// created_at giữ mặc định; số huỷ phải theo revised_at của từng vết.
	runFixture(t, tx, `
DO $$
DECLARE p bigint; o bigint; moc timestamptz;
BEGIN
 INSERT INTO person(display_name) VALUES ('test-t340-cancel-boundary') RETURNING id INTO p;
 FOREACH moc IN ARRAY ARRAY[timestamptz '2186-06-01 23:59:59', timestamptz '2186-06-02 00:00:00'] LOOP
  o := pg_temp.t_order(moc::date);
  INSERT INTO record_revision(target_table_code,target_row,before_image,after_image,reason,person_id,revised_at)
  VALUES ('sales_order',o,jsonb_build_object('id',o,'status','confirmed'),
          jsonb_build_object('id',o,'status','cancelled'),'test-t340-cancel-boundary',p,moc);
 END LOOP;
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`)
	for _, day := range []string{"2186-06-01", "2186-06-02"} {
		out := readSummary(t, tx, day)
		var cancellations int64
		for _, staff := range out.Staff {
			if staff.DisplayName == "test-t340-cancel-boundary" {
				cancellations += staff.Cancellations
			}
		}
		if cancellations != 1 {
			t.Fatalf("ngày %s phải chỉ đếm vết thuộc ngày ấy, có %d lần huỷ: %+v", day, cancellations, out.Staff)
		}
	}
}
