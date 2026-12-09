package tongquan

import (
	"encoding/json"
	"testing"
	"time"
)

// VH-02 (Claude viết trước khi làm, 2026-12-10): first_ordered_at của phiên = created_at sớm nhất của các đơn đã duyệt,
// chưa huỷ — cùng tập đơn với lines; null khi phiên chưa có đơn như thế. Đơn huỷ và đơn QR chờ duyệt không tính.
func TestI009_BangVanHanhGioGoiPhien(t *testing.T) {
	ctx, tx, _, b, _, _ := bangFixture(t)
	if _, err := tx.Exec(ctx, `
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE s bigint; ban bigint; don bigint; mon bigint; thanh_phan bigint;
BEGIN
 SELECT id INTO STRICT ban FROM dining_table WHERE label='test-t225-A';
 SELECT table_session_id INTO STRICT s FROM table_session_member WHERE dining_table_id=ban;
 SELECT id INTO STRICT mon FROM menu_item WHERE name='test-t225-mon-canh';
 SELECT id INTO STRICT thanh_phan FROM menu_component WHERE name='test-t225-canh';
 UPDATE sales_order SET created_at = now() - interval '30 minutes' WHERE table_session_id=s AND status='in_progress';
 UPDATE sales_order SET created_at = now() - interval '60 minutes' WHERE table_session_id=s AND status='cancelled';
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
 VALUES ('staff_pos','in_progress',s,ban,gen_random_uuid()::text, now() - interval '10 minutes') RETURNING id INTO don;
 PERFORM pg_temp.t225_line(don,mon,thanh_phan,'test-t225-canh',1,false,500,ARRAY[]::bigint[]);
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,qr_code_id,created_at)
 VALUES ('qr_table','pending_confirmation',s,ban,gen_random_uuid()::text,qr_code_issue(ban), now() - interval '90 minutes') RETURNING id INTO don;
 PERFORM pg_temp.t225_line(don,mon,thanh_phan,'test-t225-canh',1,false,700,ARRAY[]::bigint[]);
END $$;
SET CONSTRAINTS ALL IMMEDIATE;`); err != nil {
		t.Fatal(err)
	}
	lai, err := docBang(ctx, tx, b.SaleDate)
	if err != nil {
		t.Fatal(err)
	}
	var muonA, muonB time.Time
	if err := tx.QueryRow(ctx, `SELECT now() - interval '30 minutes',
 (SELECT o.created_at FROM sales_order o JOIN table_session_member m ON m.table_session_id = o.table_session_id
  JOIN dining_table t ON t.id = m.dining_table_id WHERE t.label = 'test-t225-B1')`).Scan(&muonA, &muonB); err != nil {
		t.Fatal(err)
	}
	a := phienCuaBan(t, lai, "test-t225-A")
	if a.FirstOrderedAt == nil || !a.FirstOrderedAt.Equal(muonA) {
		t.Fatalf("phiên A: first_ordered_at = %v, muốn %v (đơn đã duyệt sớm nhất; bỏ đơn huỷ -60', đơn chờ duyệt -90')", a.FirstOrderedAt, muonA)
	}
	if bb := phienCuaBan(t, lai, "test-t225-B1"); bb.FirstOrderedAt == nil || !bb.FirstOrderedAt.Equal(muonB) {
		t.Fatalf("phiên B1+B2: first_ordered_at = %v, muốn %v", bb.FirstOrderedAt, muonB)
	}
	c := phienCuaBan(t, lai, "test-t225-C")
	if c.FirstOrderedAt != nil {
		t.Fatalf("phiên chưa có đơn phải có first_ordered_at = null, có %v", c.FirstOrderedAt)
	}
	raw, err := json.Marshal(c)
	if err != nil {
		t.Fatal(err)
	}
	var wire map[string]json.RawMessage
	if err := json.Unmarshal(raw, &wire); err != nil {
		t.Fatal(err)
	}
	if v, ok := wire["first_ordered_at"]; !ok || string(v) != "null" {
		t.Fatalf("JSON phiên phải có khoá first_ordered_at = null: %s", raw)
	}
}
