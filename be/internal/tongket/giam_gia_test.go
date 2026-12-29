package tongket

import (
	"context"
	"testing"
)

// T-580, ADR-098 điểm 2: doanh thu của hoá đơn là tổng dòng trừ tiền giảm cả đơn. Mọi câu cộng doanh thu của gói phải ra cùng một số.
func TestI014_GiamGiaKhongPhaiDoanhThu(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `DO $$
DECLARE s bigint; chu bigint;
BEGIN
 INSERT INTO person(display_name,is_owner) VALUES('t580 chủ',true) RETURNING id INTO chu;
 PERFORM set_config('shop.actor_person_id',chu::text,true);
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,discount_vnd,discount_customer_name,sale_date,booked_at) VALUES(s,100000,70000,30000,'khách quen','1990-03-05','1990-03-05T08:00+07');
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,50000,50000,'1990-03-05','1990-03-05T08:30+07');
END $$;`)
	repo := newRepository(tx)
	so, err := repo.docKhoang(ctx, "1990-03-05", "1990-03-05")
	if err != nil {
		t.Fatal(err)
	}
	if so.Revenue.TotalVnd != 120000 || so.Revenue.TableSessionVnd != 120000 || so.ByChannel[0].TotalVnd != 120000 || so.OrderCount != 2 {
		t.Errorf("số cả khoảng: %+v %+v", so.Revenue, so.ByChannel)
	}
	lai, err := DocLoiLaiKhoang(ctx, tx, "1990-03-05", "1990-03-05")
	if err != nil {
		t.Fatal(err)
	}
	if lai[0].RevenueVnd != 120000 {
		t.Errorf("tiền bán trong lãi: %d", lai[0].RevenueVnd)
	}
	nhom, err := repo.docKhachNhom(ctx, "1990-03-05", "1990-03-05")
	if err != nil {
		t.Fatal(err)
	}
	var tong int64
	for _, x := range nhom {
		tong += x.tien
	}
	if tong != 120000 {
		t.Errorf("tiền các nhóm khách cộng lại: %d", tong)
	}
}
