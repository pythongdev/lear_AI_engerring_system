package tongket

// TKY-07 — tiền nguyên liệu của kỳ bằng khoản nguyên liệu của lãi kỳ, giá mua cuối kỳ so với hôm trước kỳ, mua so với dùng. Dữ liệu 1994, lùi lại sau ca.

import (
	"context"
	"math/big"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

const nguyenLieuKyFixture = `
SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_mua(ten text, ngay date, luong numeric, tien bigint) RETURNS void LANGUAGE plpgsql AS $$
DECLARE i bigint; x bigint; l bigint;
BEGIN
 SELECT id INTO STRICT i FROM supply_item WHERE name = 'tky07 '||ten; SELECT id, expense_category_id INTO x, l FROM expense_item WHERE supply_item_id = i;
 IF luong IS NOT NULL THEN INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(i,ngay,'purchased',luong); END IF;
 IF tien IS NOT NULL THEN INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES(l,x,tien,ngay,ngay); END IF;
END $$;
CREATE FUNCTION pg_temp.t_dung(ten text, ngay date, luong numeric) RETURNS void LANGUAGE sql AS $$
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) SELECT id,ngay,'used',luong FROM supply_item WHERE name = 'tky07 '||ten $$;
DO $$
DECLARE d date; l bigint; i bigint; ten text;
BEGIN
 INSERT INTO expense_category(name,paid_from_till,tracks_supply) VALUES('tky07 Mua hàng',false,true) RETURNING id INTO l;
 FOREACH ten IN ARRAY ARRAY['Gạo','Hành','Dầu','Trứng','Thịt'] LOOP
  INSERT INTO supply_item(name,purchase_unit) VALUES('tky07 '||ten,'kg') RETURNING id INTO i;
  INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(l,'tky07 '||ten,true,i);
 END LOOP;
 FOR d IN SELECT n::date FROM generate_series(date '1994-03-07', date '1994-03-17', interval '1 day') n LOOP
  PERFORM pg_temp.t_bill(d,1000000), pg_temp.t_dung('Gạo',d,2.5);
 END LOOP;
 -- Gạo lên từ 20 000 lên 23 000 hôm thứ Ba. Hành chỉ ghi lượng, chưa có tiền. Dầu ngừng ghi lượng dùng nên máy lấy trung bình.
 PERFORM pg_temp.t_mua('Gạo','1994-03-07',10,200000), pg_temp.t_mua('Gạo','1994-03-15',10,230000);
 PERFORM pg_temp.t_mua('Hành','1994-03-08',5,NULL), pg_temp.t_dung('Hành','1994-03-14',0.2), pg_temp.t_dung('Hành','1994-03-15',0.1), pg_temp.t_dung('Hành','1994-03-16',0.1), pg_temp.t_dung('Hành','1994-03-17',0.1);
 PERFORM pg_temp.t_mua('Dầu','1994-03-08',5,100000), pg_temp.t_dung('Dầu','1994-03-08',1);
 -- Trứng mới mua lần đầu trong kỳ, hôm mua chưa ghi lượng dùng. Thịt có tiền mua mà quên ghi lượng.
 PERFORM pg_temp.t_mua('Trứng','1994-03-16',100,300000), pg_temp.t_dung('Trứng','1994-03-17',10);
 PERFORM pg_temp.t_mua('Thịt','1994-03-09',2,200000), pg_temp.t_mua('Thịt','1994-03-14',NULL,90000), pg_temp.t_dung('Thịt','1994-03-14',1), pg_temp.t_dung('Thịt','1994-03-15',0), pg_temp.t_dung('Thịt','1994-03-16',0), pg_temp.t_dung('Thịt','1994-03-17',0);
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,received_date) VALUES(l,7000,'1994-03-15','1994-03-15');
END $$;`

func TestI025_NguyenLieuKyBangKhoanCuaLai(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, nguyenLieuKyFixture)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func(period, ngay string) NguyenLieuCuaKy {
		t.Helper()
		moc := time.Date(1994, 3, 17, 0, 30, 0, 0, loc).UTC()
		out, e := docNguyenLieuKy(ctx, tx, moc, period, ngay)
		if e != nil {
			t.Fatal(e)
		}
		// Tổng từng thứ, dòng nguyên liệu của lời lãi từng ngày và số của khối này là một.
		var tong, tungNgay int64
		for _, x := range out.Items {
			if x.CostVnd != nil {
				tong += *x.CostVnd
			}
		}
		lai, e := DocLoiLaiKhoang(ctx, tx, max(out.Period.From, *out.Period.FirstSaleDate), out.Period.To)
		if e != nil {
			t.Fatal(e)
		}
		for _, d := range lai {
			for _, l := range d.Lines {
				if l.Code == KhoanNguyenLieu && l.AmountVnd != nil {
					tungNgay += *l.AmountVnd
				}
			}
		}
		if tong == 0 || tungNgay != tong || so(out.UsedVnd) != tong {
			t.Fatalf("%s: từng thứ cộng %d, khối này %d, lời lãi từng ngày %d", period, tong, so(out.UsedVnd), tungNgay)
		}
		return out
	}
	out := doc("week", "1994-03-17")
	thu := map[string]ThuDungKy{}
	for _, x := range out.Items {
		thu[x.Name] = x
	}
	chu := func(p *string) string {
		if p == nil {
			return "nil"
		}
		return *p
	}
	for _, c := range []struct {
		ten, dung, mua, du              string
		tien, uoc, thieuGia, thieuLuong int64
	}{
		// 2,5 × 20 000 + 3 × 2,5 × 23 000.
		{"Gạo", "10", "10", "0", 222500, 0, 0, 0},
		{"Hành", "0.5", "0", "-0.5", 999, 0, 4, 0},
		{"Dầu", "4", "0", "-4", 80000, 4, 0, 0},
		{"Trứng", "10", "100", "nil", 30000, 0, 0, 1},
		{"Thịt", "1", "0", "nil", 100000, 0, 0, 0},
	} {
		x := thu["tky07 "+c.ten]
		if chu(x.UsedQuantity) != c.dung || x.PurchasedQuantity != c.mua || chu(x.DifferenceQuantity) != c.du || so(x.CostVnd) != c.tien || x.EstimatedDays != c.uoc || x.MissingPriceDays != c.thieuGia || x.MissingUsageDays != c.thieuLuong {
			t.Fatalf("%s: %+v dùng %s dư %s tiền %d", c.ten, x, chu(x.UsedQuantity), chu(x.DifferenceQuantity), so(x.CostVnd))
		}
	}
	if len(out.Items) != 5 || out.Items[0].Name != "tky07 Gạo" || out.Items[4].Name != "tky07 Hành" || out.Items[4].CostPercent != nil || so(out.Items[0].CostPercent) != 51 {
		t.Fatalf("thứ tự: %+v", out.Items)
	}
	if out.PriceBaseDate != "1994-03-13" || len(out.PriceChanges) != 1 || !reflect.DeepEqual(out.NoPrice, []string{"tky07 Hành"}) || !reflect.DeepEqual(out.NoPreviousPrice, []string{"tky07 Trứng"}) {
		t.Fatalf("giá: %+v", out)
	}
	if g := out.PriceChanges[0]; g.PreviousUnitPriceVnd != 20000 || g.UnitPriceVnd != 23000 || g.ChangePercent != 15 || so(g.ExtraCostVnd) != 22500 || out.PriceRiseCostVnd != 22500 {
		t.Fatalf("gạo lên giá: %+v %d", g, so(g.ExtraCostVnd))
	}
	if out.UnassignedPurchasesVnd != 7000 || out.PreviousRevenuePercent == nil {
		t.Fatalf("mua chưa gắn thứ %d, kỳ trước %v", out.UnassignedPurchasesVnd, out.PreviousRevenuePercent)
	}
	// Kỳ có ngày đầu tiên dùng máy: so với giá của chính ngày ấy; thứ mua sau ngày ấy là chưa có giá để so.
	thang := doc("month", "1994-03-17")
	if thang.PriceBaseDate != "1994-03-07" || len(thang.PriceChanges) != 1 || len(thang.NoPreviousPrice) != 3 || thang.PreviousRevenuePercent != nil {
		t.Fatalf("tháng đầu tiên: %+v", thang)
	}
	// Kỳ trước ngày dùng máy: không có số, không phải 0.
	moc := time.Date(1994, 3, 17, 0, 30, 0, 0, loc).UTC()
	truoc, err := docNguyenLieuKy(ctx, tx, moc, "month", "1994-01-10")
	if err != nil || truoc.UsedVnd != nil || truoc.Items == nil || len(truoc.Items) != 0 {
		t.Fatalf("trước ngày dùng máy: %+v %v", truoc, err)
	}
}

func TestI025_GiaDoiXepLenTruocDoiNhieuTruoc(t *testing.T) {
	gia := func(tien int64) giaMua { return giaMua{tien: big.NewRat(tien, 1), luong: big.NewRat(1, 1)} }
	gom, nay, cu := map[int64]*thuGom{}, map[int64]giaMua{}, map[int64]giaMua{}
	for i, x := range []int64{990, 700, 1020, 1300, 1004} {
		id := int64(i + 1)
		gom[id] = &thuGom{ThuDungKy: ThuDungKy{SupplyItemID: id, Name: string(rune('a' + i))}, mua: new(big.Rat), dungCoTien: new(big.Rat)}
		nay[id], cu[id] = gia(x), gia(1000)
	}
	var out NguyenLieuCuaKy
	if err := out.xep(gom, nay, cu); err != nil {
		t.Fatal(err)
	}
	ds := []int64{}
	for _, x := range out.PriceChanges {
		ds = append(ds, x.ChangePercent)
	}
	// 1 004 so với 1 000 chưa tới nửa phần trăm nên không kể.
	if !reflect.DeepEqual(ds, []int64{30, 2, -30, -1}) {
		t.Fatalf("thứ tự: %v", ds)
	}
}

func TestI025_NguyenLieuThieuSoKhongRaKetLuan(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	doc := func() NguyenLieuCuaKy {
		t.Helper()
		out, e := docNguyenLieuKy(ctx, tx, time.Date(1994, 3, 17, 12, 0, 0, 0, loc).UTC(), "week", "1994-03-17")
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	// Có bán, chưa ghi nguyên liệu nào: chưa biết, không phải hết 0 đồng.
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED; SELECT pg_temp.t_bill('1994-03-07',1000), pg_temp.t_bill('1994-03-15',1000)`)
	if out := doc(); out.UsedVnd != nil || out.RevenuePercent != nil || out.PreviousRevenuePercent != nil || !out.Period.PreviousComparable || out.PriceComparedItems != 0 {
		t.Fatalf("sổ trống: %+v", out)
	}
	runFixture(t, tx, nguyenLieuKyFixture)
	truoc := doc()
	// Tôm có tiền mà quên lượng, chưa ghi dùng. Tiêu chưa từng mua, ghi dùng 0. Một khoản mua gạo giá trên trời đã xoá.
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED;
DO $$ DECLARE i bigint; l bigint; ten text; BEGIN
 PERFORM set_config('shop.revision_reason','thử',true);
 SELECT id INTO l FROM expense_category WHERE name='tky07 Mua hàng';
 FOREACH ten IN ARRAY ARRAY['Tôm','Tiêu'] LOOP
  INSERT INTO supply_item(name,purchase_unit) VALUES('tky07 '||ten,'kg') RETURNING id INTO i;
  INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(l,'tky07 '||ten,true,i);
 END LOOP;
 PERFORM pg_temp.t_mua('Tôm','1994-03-15',NULL,90000), pg_temp.t_dung('Tiêu','1994-03-15',0);
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) SELECT l,id,9000000,'1994-03-15','1994-03-15' FROM expense_item WHERE name = 'tky07 Gạo' RETURNING id INTO i;
 UPDATE expense SET deleted_at = now(), deleted_by_person_id = current_setting('shop.actor_person_id')::bigint WHERE id = i;
END $$;`)
	out := doc()
	if !reflect.DeepEqual(out.NoPrice, []string{"tky07 Hành", "tky07 Tôm"}) || out.PriceComparedItems != truoc.PriceComparedItems || truoc.PriceComparedItems != 3 {
		t.Fatalf("thứ chưa có giá: %v, so được %d", out.NoPrice, out.PriceComparedItems)
	}
	if so(out.UsedVnd) != so(truoc.UsedVnd) || !reflect.DeepEqual(out.PriceChanges[0].UnitPriceVnd, int64(23000)) {
		t.Fatalf("khoản đã xoá vẫn vào giá: %d, trước %d, %+v", so(out.UsedVnd), so(truoc.UsedVnd), out.PriceChanges)
	}
}
