// TQ3-11 A4: từ dữ liệu trong database tới luật, đi hết đường DocDeXuatNgay — bắt chỗ nối nguồn vào luật bị gán nhầm hay bỏ sót
// (lượt duyệt độc lập 2026-12-24).
package tongquan

import (
	"context"
	"fmt"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/testhelper"
	"github.com/jackc/pgx/v5"
)

func TestQC14_DeXuatNgayTuDuLieuDenLuat(t *testing.T) {
	ctx := context.Background()
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer owner.Close(ctx)
	var chu int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES('test-tq311 nguồn',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	ghi := func(fn func(pgx.Tx) error) error {
		return pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
			if _, e := tx.Exec(ctx, `SET CONSTRAINTS ALL DEFERRED`); e != nil {
				return e
			}
			if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),set_config('shop.actor_person_id',$1::text,true),
				set_config('shop.revision_reason','test-tq311',true)`, fmt.Sprint(chu)); e != nil {
				return e
			}
			return fn(tx)
		})
	}
	don := func(tx pgx.Tx, moc string, n int, giao, thuTien bool) error {
		kenh, cach, tt := "pickup", "shop_pickup", "confirmed"
		if giao {
			kenh, cach = "delivery", "door_delivery"
		}
		if thuTien {
			tt = "completed"
		}
		for range n {
			var id int64
			if e := tx.QueryRow(ctx, `INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,delivery_address,customer_needed_at,submission_code,created_at)
				VALUES($1,$2,$3,'0900000000','test-address',$4::timestamptz,gen_random_uuid()::text,$4::timestamptz) RETURNING id`, kenh, tt, cach, moc).Scan(&id); e != nil {
				return e
			}
			if !thuTien {
				continue
			}
			if _, e := tx.Exec(ctx, `INSERT INTO bill(sales_order_id,due_vnd,cash_vnd,booked_at,sale_date)
				VALUES($1,1000,1000,$2::timestamptz,($2::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)`, id, moc); e != nil {
				return e
			}
		}
		return nil
	}
	if err = ghi(func(tx pgx.Tx) error {
		// Hai ngày mẫu cùng thứ, mỗi ngày 10 đơn trước 08:30 và 4 đơn sau ⇒ thường 10 rồi 14, vắng từ 07:30.
		for _, d := range []string{"2196-05-05", "2196-05-12"} {
			if e := don(tx, d+" 07:05+07", 10, false, true); e != nil {
				return e
			}
			if e := don(tx, d+" 09:05+07", 4, false, true); e != nil {
				return e
			}
		}
		// Hôm nay trước 08:30: 4 đến lấy, 2 giao, 1 của bàn = 7; sau 08:30 thêm 3 đơn, không được tính vào N6.
		if e := don(tx, "2196-05-19 07:05+07", 4, false, false); e != nil {
			return e
		}
		if e := don(tx, "2196-05-19 08:10+07", 2, true, false); e != nil {
			return e
		}
		if e := don(tx, "2196-05-19 09:10+07", 3, false, false); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, `
WITH mc AS (INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('test-tq311-n',100,false) RETURNING id),
 mcs AS (INSERT INTO menu_component_station(menu_component_id,station_code) SELECT id,'trang_banh' FROM mc),
 mi AS (INSERT INTO menu_item(name) VALUES('test-tq311-n') RETURNING id),
 mic AS (INSERT INTO menu_item_component(menu_item_id,menu_component_id,quantity) SELECT mi.id,mc.id,1 FROM mi,mc),
 s AS (INSERT INTO table_session(status) VALUES('serving') RETURNING id),
 b AS (INSERT INTO dining_table(label) VALUES('tq311-N') RETURNING id),
 m AS (INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed) SELECT s.id,b.id,false FROM s,b),
 o AS (INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
   SELECT 'staff_pos','in_progress',s.id,b.id,gen_random_uuid()::text,'2196-05-19 08:05+07' FROM s,b RETURNING id),
 l AS (INSERT INTO order_line(sales_order_id,quantity,menu_item_id,item_name,unit_price_vnd,component_count) SELECT o.id,1,mi.id,'tq311',100,1 FROM o,mi RETURNING id),
 c AS (INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
   SELECT l.id,1,1,mc.id,'tq311',1,false,100 FROM l,mc RETURNING id),
 j AS (INSERT INTO station_job(sales_order_id,order_line_id,order_line_component_id,station_code,line_quantity,component_quantity,position,status)
   SELECT o.id,l.id,c.id,'trang_banh',1,1,1,'pending' FROM o,l,c)
SELECT id FROM s`)
		return e
	}); err != nil {
		t.Fatal(err)
	}

	cu := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = cu })
	for _, tc := range []struct {
		gio  string
		muon []string
	}{
		{"08:30", []string{"N7 bàn tq311-N đợi 25", "N4 2 đơn vắng 07:30", "N6 7 so 10.0"}},
		{"09:30", []string{"N7 bàn tq311-N đợi 85", "N4 2 đơn vắng 07:30", "N6 7 so 10.0"}},
		{"11:00", []string{"N7 bàn tq311-N đợi 175", "N5 10 so 14.0"}},
	} {
		luc, e := time.Parse("2006-01-02 15:04Z07", "2196-05-19 "+tc.gio+"+07")
		if e != nil {
			t.Fatal(e)
		}
		ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return luc, nil }
		out, e := NewService(pool).DocDeXuatNgay(ctx, chu)
		if e != nil {
			t.Fatal(e)
		}
		got := []string{}
		for _, d := range out.Proposals {
			switch p := d.Params; d.RuleCode {
			case "N7":
				for _, b := range p.Tables {
					got = append(got, fmt.Sprintf("N7 bàn %s đợi %d", b.TableLabels[0], b.WaitingMinutes))
				}
			case "N4":
				got = append(got, fmt.Sprintf("N4 %d đơn vắng %s", *p.OrderCount, *p.QuietFrom))
			case "N5", "N6":
				got = append(got, fmt.Sprintf("%s %d so %s", d.RuleCode, *p.OrderCount, *p.UsualOrders))
			}
		}
		if !reflect.DeepEqual(got, tc.muon) {
			t.Errorf("%s: %q, cần %q", tc.gio, got, tc.muon)
		}
	}
}
