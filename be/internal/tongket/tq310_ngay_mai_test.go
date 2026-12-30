// TQ3-10: món nên chuẩn bị cho ngày mai — trung bình bốn ngày cùng thứ. Claude viết trước code.
package tongket

import (
	"context"
	"fmt"
	"reflect"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"
)

// menu310 dựng menu nhỏ và hàm bán: pg_temp.t_ban(ngày, món, số).
const menu310 = `
SET CONSTRAINTS ALL DEFERRED;
CREATE TEMP TABLE t310(ten text PRIMARY KEY, id bigint);
DO $$
DECLARE banh bigint; trung bigint; a bigint; b bigint; c bigint; d bigint; cb bigint; an bigint; moi bigint;
BEGIN
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tq310 bánh',1,true) RETURNING id INTO banh;
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES('tq310 trứng',1,true) RETURNING id INTO trung;
 INSERT INTO menu_item(name) VALUES('tq310 bánh lẻ') RETURNING id INTO a;
 INSERT INTO menu_item(name) VALUES('tq310 trứng bánh') RETURNING id INTO b;
 INSERT INTO menu_item(name,first_sold_at,discontinued_at) VALUES('tq310 ngừng bán',now(),now()) RETURNING id INTO c;
 INSERT INTO menu_item(name) VALUES('tq310 chưa ai gọi') RETURNING id INTO d;
 INSERT INTO menu_item_component(menu_item_id,menu_component_id,quantity) VALUES(a,banh,1),(b,trung,1),(b,banh,4),(c,banh,2),(d,banh,1);
 INSERT INTO menu_combo(name,price_vnd) VALUES('tq310 combo',100) RETURNING id INTO cb;
 INSERT INTO menu_combo(name,price_vnd,hidden_at,hidden_by_person_id) VALUES('tq310 combo ẩn',100,now(),current_setting('shop.actor_person_id')::bigint) RETURNING id INTO an;
 INSERT INTO menu_combo_item(menu_combo_id,menu_item_id,quantity) VALUES(cb,a,3),(an,a,1);
 INSERT INTO t310 VALUES('bánh',a),('trứng',b),('ngừng',c),('combo',cb),('ẩn',an);
END $$;
CREATE FUNCTION pg_temp.t_ban(day date, mon text, q integer) RETURNS void LANGUAGE plpgsql AS $$
DECLARE o bigint; b bigint; r bigint; m bigint;
BEGIN
 SELECT id INTO m FROM t310 WHERE ten = mon;
 b:=pg_temp.t_bill(day,1000); SELECT sales_order_id INTO o FROM bill WHERE id=b;
 IF mon IN ('combo','ẩn') THEN
  INSERT INTO order_line(sales_order_id,menu_combo_id,quantity,item_name,unit_price_vnd) VALUES(o,m,q,'tên cũ',100) RETURNING id INTO r;
  PERFORM pg_temp.t_dong(o,(SELECT id FROM t310 WHERE ten='bánh'),q*CASE mon WHEN 'combo' THEN 3 ELSE 1 END,r);
 ELSE
  PERFORM pg_temp.t_dong(o,m,q);
 END IF;
END $$;`

func dung310(t *testing.T) (pgx.Tx, func(ngay, mon string, so int)) {
	t.Helper()
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	// Chỉ lấy hàm t_dong của fixture TQ3-09, không lấy dữ liệu.
	runFixture(t, tx, bayDongFixture[:strings.Index(bayDongFixture, "DO $$")])
	runFixture(t, tx, menu310)
	return tx, func(ngay, mon string, so int) {
		runFixture(t, tx, fmt.Sprintf("SELECT pg_temp.t_ban('%s','%s',%d)", ngay, mon, so))
	}
}

// doc310 đọc theo tên, chỉ các dòng của fixture; −1 là null.
func doc310(t *testing.T, tx pgx.Tx, homNay string) (ChuanBiNgayMai, map[string]int64) {
	t.Helper()
	out, err := newRepository(tx).chuanBiNgayMai(context.Background(), homNay)
	if err != nil {
		t.Fatal(err)
	}
	so := map[string]int64{}
	ghi := func(ten string, tb *int64) {
		if !strings.HasPrefix(ten, "tq310 ") {
			return
		}
		if _, trung := so[ten]; trung {
			t.Fatalf("lặp dòng %s", ten)
		}
		so[ten] = -1
		if tb != nil {
			so[ten] = *tb
		}
	}
	for _, x := range out.Components {
		ghi(x.Name, x.AverageQuantity)
	}
	for _, x := range out.Items {
		ghi(x.Name, x.AverageQuantity)
		if x.IsPortion != (x.Name == "tq310 trứng bánh") && strings.HasPrefix(x.Name, "tq310 ") {
			t.Errorf("cờ suất sai: %+v", x)
		}
	}
	for _, x := range out.Combos {
		ghi(x.Name, x.AverageQuantity)
	}
	return out, so
}

// Hôm nay 2189-03-10; ngày mai 11; ngày mẫu 02-11, 02-18, 02-25, 03-04 (2189 không nhuận).
func TestQC14_ChuanBiNgayMaiTrungBinhBonNgayCungThu(t *testing.T) {
	tx, ban := dung310(t)
	ban("2189-02-11", "bánh", 10)
	ban("2189-02-18", "bánh", 11)
	ban("2189-02-25", "bánh", 10)
	ban("2189-03-04", "bánh", 11)  // 42 / 4 = 10,5 → 11
	ban("2189-03-04", "trứng", 5)  // chỉ một ngày: 5 / 4 = 1,25 → 1
	ban("2189-02-18", "combo", 1)  // 1 / 4 → 0; con: 3 bánh
	ban("2189-02-11", "ngừng", 40) // không vào danh sách món, bánh của nó vẫn là bánh đã làm
	ban("2189-02-11", "ẩn", 4)
	// Không tính: hôm nay, tuần thứ năm, ngày khác thứ.
	ban("2189-03-10", "bánh", 900)
	ban("2189-02-04", "bánh", 900)
	ban("2189-03-05", "bánh", 900)
	out, so := doc310(t, tx, "2189-03-10")
	if out.SaleDate != "2189-03-11" || out.DaysCounted != 4 ||
		!reflect.DeepEqual(out.SampleDates, []string{"2189-02-11", "2189-02-18", "2189-02-25", "2189-03-04"}) {
		t.Fatalf("ngày mai và ngày mẫu: %+v", out)
	}
	// Bánh lẻ: 42 + combo 3 + ẩn 4 = 49 / 4 = 12,25 → 12.
	// Bánh cái: 49 + trứng 5×4 + ngừng 40×2 = 149 / 4 = 37,25 → 37; trứng: 5 / 4 → 1.
	muon := map[string]int64{"tq310 bánh": 37, "tq310 trứng": 1, "tq310 bánh lẻ": 12, "tq310 trứng bánh": 1,
		"tq310 chưa ai gọi": 0, "tq310 combo": 0}
	if !reflect.DeepEqual(so, muon) {
		t.Fatalf("trung bình = %v, cần %v", so, muon)
	}
	for i := 1; i < len(out.Items); i++ {
		if *out.Items[i-1].AverageQuantity < *out.Items[i].AverageQuantity {
			t.Fatalf("món phải xếp nhiều trước: %+v", out.Items)
		}
	}
}

func TestQC14_ChuanBiNgayMaiNgayNghiVaLamTron(t *testing.T) {
	tx, ban := dung310(t)
	// Một ngày nghỉ: chia ba, không chia bốn. 2 + 2 + 1 = 5 / 3 = 1,67 → 2; trứng 1 + 0 + 0 = 1/3 → 0.
	ban("2189-02-11", "bánh", 2)
	ban("2189-02-18", "bánh", 2)
	ban("2189-03-04", "bánh", 1)
	ban("2189-03-04", "trứng", 1)
	out, so := doc310(t, tx, "2189-03-10")
	if out.DaysCounted != 3 || so["tq310 bánh lẻ"] != 2 || so["tq310 trứng bánh"] != 0 || so["tq310 bánh"] != 3 {
		t.Fatalf("chia cho ngày có bán: %d, %v", out.DaysCounted, so)
	}
	// Nửa xa 0: hai ngày có bán, tổng 1 → 0,5 → 1.
	ban("2189-05-06", "trứng", 1)
	ban("2189-05-13", "ngừng", 1)
	if out, so = doc310(t, tx, "2189-05-19"); out.DaysCounted != 2 || so["tq310 trứng bánh"] != 1 {
		t.Fatalf("0,5 phải thành 1: %d, %v", out.DaysCounted, so)
	}
	// Không ngày mẫu nào có bán: mọi trung bình null, không phải 0, và vẫn đủ món đang bán.
	out, so = doc310(t, tx, "2189-09-01")
	if out.DaysCounted != 0 || len(so) != 6 {
		t.Fatalf("không ngày có bán: %+v", out)
	}
	for ten, tb := range so {
		if tb != -1 {
			t.Errorf("%s phải null, nhận %d", ten, tb)
		}
	}
}
