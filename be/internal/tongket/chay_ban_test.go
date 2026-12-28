package tongket

// TKY-21 — các khâu cộng lại đúng bằng phút chờ của TKY-11, không chia đoán khi thiếu vết; lượt bàn và giao hàng đọc đúng sổ. Dữ liệu 1994, lùi lại sau ca.

import (
	"context"
	"encoding/json"
	"maps"
	"strconv"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

func TestI021_ChiaLanDoiTheoKhau(t *testing.T) {
	x := func(ma string, giay int64) tramXong { return tramXong{ma, giay} }
	for _, c := range []struct {
		ten  string
		doi  int64
		tram []tramXong
		muon map[string]int64
	}{
		{"ba trạm lần lượt", 600, []tramXong{x("gap_banh", 420), x("trang_banh", 300), x("canh", 60)}, map[string]int64{"canh": 60, "trang_banh": 240, "gap_banh": 120, KhauMangRa: 180}},
		{"hai trạm bấm cùng một lần", 600, []tramXong{x("gap_banh", 420), x("trang_banh", 420), x("canh", 60)}, map[string]int64{"canh": 60, KhauChuaRo: 360, KhauMangRa: 180}},
		{"một trạm có món không có mẻ", 600, []tramXong{x("gap_banh", -1), x("trang_banh", 420)}, map[string]int64{KhauChuaRo: 600}},
		{"không có trạm nào", 600, nil, map[string]int64{KhauChuaRo: 600}},
		{"món lấy sang từ đơn khác, xong từ trước", 90, []tramXong{x("trang_banh", 0)}, map[string]int64{"trang_banh": 0, KhauMangRa: 90}},
		{"làm tròn giây quá lần đợi", 100, []tramXong{x("trang_banh", 101)}, map[string]int64{"trang_banh": 100, KhauMangRa: 0}},
	} {
		if g := (donDoi{giayDoi: c.doi, tram: c.tram}).chiaKhau(); !maps.Equal(g, c.muon) {
			t.Errorf("%s: %v, cần %v", c.ten, g, c.muon)
		}
	}
}

func phanChuc(t *testing.T, s *string) int64 {
	t.Helper()
	n, err := strconv.ParseInt(strings.Replace(*s, ".", "", 1), 10, 64)
	if err != nil {
		t.Fatal(err)
	}
	return n
}

// Ba khâu đều lẻ 1/3 phút: làm tròn từng khâu thì tổng lệch.
func TestI021_CacKhauCongDungBangPhutCho(t *testing.T) {
	don := func(gio int64, doi int64, thieu bool) donDoi {
		return donDoi{phien: gio, giayDuyet: gio, giayDoi: doi, thieuVet: thieu, tram: []tramXong{{"trang_banh", doi / 3}, {"gap_banh", doi * 2 / 3}}}
	}
	ds := []ngayVanHanh{
		{ngay: "2026-01-05", don: []donDoi{don(gioDongTu, 500, false), don(gioDongTu+1, 401, false), don(gioDongDen, 9000, false), don(gioDongTu+2, 9000, true)}},
		{ngay: "2026-01-10", don: []donDoi{don(gioDongTu, 731, false)}}, // thứ Bảy
	}
	k, so := gomKhau(ds), gomVanHanh(ds)
	if k.Orders != so.PeakWaitOrders || k.Orders != 3 || k.WeekdayOrders != 2 || k.WeekendOrders != 1 || *k.WaitMinutes != *so.PeakWaitMinutes || len(k.Items) != 3 {
		t.Fatalf("%+v %+v", k, so)
	}
	var ca, thuong, cuoi int64
	for _, x := range k.Items {
		ca, thuong, cuoi = ca+phanChuc(t, &x.Minutes), thuong+phanChuc(t, x.WeekdayMinutes), cuoi+phanChuc(t, x.WeekendMinutes)
	}
	if ca != phanChuc(t, k.WaitMinutes) || thuong != phanChuc(t, k.WeekdayMinutes) || cuoi != phanChuc(t, k.WeekendMinutes) {
		t.Fatalf("các khâu cộng lại %d %d %d, phút chờ %s %s %s", ca, thuong, cuoi, *k.WaitMinutes, *k.WeekdayMinutes, *k.WeekendMinutes)
	}
	if rong := gomKhau(nil); rong.WaitMinutes != nil || rong.SlowestCode != nil || len(rong.Items) != 0 {
		t.Fatalf("%+v", rong)
	}
}

func TestI021_LuotBanVaSucChuaGioDong(t *testing.T) {
	ds := []ngayVanHanh{{ngay: "2026-01-05"}, {ngay: "2026-01-06"}, {ngay: "2026-01-07"}}
	// 10 bàn, ngồi trung bình 30 phút: hai giờ đông đón được nhiều nhất 40 lượt một ngày.
	theo := map[string]soBanNgay{
		"2026-01-05": {soBan: 10, luot: 45, luotRo: 40, giayNgoi: 40 * 1800, luotDong: 36, giayKin: 300},
		"2026-01-06": {soBan: 10, luot: 40, luotRo: 40, giayNgoi: 40 * 1800, luotDong: 36},
	}
	b := gomBan(ds, theo)
	if *b.Tables != 10 || b.Turns != 85 || b.UnclearTurns != 5 || *b.TurnsPerTable != "4.3" || *b.SitMinutes != 30 || *b.PeakTurns != "36.0" || *b.PeakCapacity != "40.0" || *b.PeakPercent != 90 || !b.NearFull || b.FullDays != 1 || *b.FullMinutes != 5 {
		t.Fatalf("%+v", b)
	}
	theo["2026-01-06"] = soBanNgay{soBan: 10, luot: 40, luotRo: 40, giayNgoi: 40 * 1800, luotDong: 35}
	if b = gomBan(ds, theo); *b.PeakPercent != 89 || b.NearFull {
		t.Fatalf("dưới ngưỡng một phần trăm: %+v", b)
	}
	if b = gomBan(ds, nil); b.Tables != nil || b.TurnsPerTable != nil || b.SitMinutes != nil || b.PeakPercent != nil || b.FullMinutes != nil || b.NearFull {
		t.Fatalf("không ngày nào có khách ngồi: %+v", b)
	}
}

func TestI021_GiaoDungHenKhongLamTronLen(t *testing.T) {
	g := gomGiao([]ngayVanHanh{{ngay: "a"}, {ngay: "b"}}, map[string]ngayGiao{"a": {don: 200, coHen: 199, muon: 1, henSau: 3}, "ngoài kỳ": {don: 9, coHen: 9}})
	if g.Orders != 200 || *g.PerDay != "100.0" || g.TimedOrders != 199 || *g.OnTime != 99 || g.AfterPeakSet != 3 {
		t.Fatalf("%+v", g)
	}
	if g = gomGiao([]ngayVanHanh{{ngay: "a"}}, map[string]ngayGiao{"a": {don: 2}}); g.OnTime != nil {
		t.Fatal("không đơn nào có giờ hẹn mà đã nói đúng hẹn")
	}
	m := gomMat([]lanMat{{"2026-01-06", "07:10", -1}, {"2026-01-05", "08:00", 61}})
	if m.Count != 2 || m.Minutes != 2 || m.Items[0].Minutes != nil || *m.Items[1].Minutes != 2 {
		t.Fatalf("%+v", m)
	}
}

const chayBanFixture = `SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE o bigint; j bigint; me bigint; nguoi bigint := current_setting('shop.actor_person_id')::bigint; x record;
BEGIN
 PERFORM set_config('shop.revision_reason','thử',true);
 -- Hai đơn của bàn 07:30 (đợi 5 và 12 phút) có mẻ: đơn đầu xong ở phút 3, đơn sau xong ở phút 10.
 FOR x IN SELECT v.id, v.created_at, CASE WHEN v.created_at = '1994-03-14T07:31+07' THEN interval '3 min' ELSE interval '10 min' END AS sau
   FROM station_job v JOIN sales_order d ON d.id = v.sales_order_id JOIN bill b ON b.table_session_id = d.table_session_id
   WHERE b.due_vnd = 8000 AND b.sale_date = '1994-03-14' AND d.status <> 'cancelled' LOOP
  INSERT INTO production_batch(made_at) VALUES(x.created_at + x.sau) RETURNING id INTO me;
  INSERT INTO production_batch_item(production_batch_id,made_for_station_job_id,station_job_id) VALUES(me,x.id,x.id);
 END LOOP;
 -- Mất mạng 08:00–08:12 ngày 15; ngày 16 chưa khép.
 INSERT INTO shop_blind_spell(started_at,ended_at,ended_by_person_id) VALUES('1994-03-15T08:00+07','1994-03-15T08:12+07',nguoi),('1994-03-16T09:00+07',NULL,NULL);
END $$;`

func TestI021_ChayBanDocDungSo(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	for _, f := range []string{revenueFixture, khachKyFixture, vanHanhFixture, chayBanFixture} {
		runFixture(t, tx, f)
	}
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	out, err := docVanHanhKy(ctx, tx, time.Date(1994, 3, 16, 12, 0, 0, 0, loc).UTC(), "week", "1994-03-16")
	if err != nil {
		t.Fatal(err)
	}
	k := out.Stages
	if k.Orders != 2 || *k.WaitMinutes != "8.5" || *k.WaitMinutes != *out.Current.PeakWaitMinutes || len(k.Items) != 2 || k.Items[0].Code != "quay" || k.Items[0].Minutes != "6.5" || k.Items[1].Code != KhauMangRa || k.Items[1].Minutes != "2.0" || *k.SlowestCode != "quay" || k.WeekendMinutes != nil {
		b, _ := json.Marshal(k)
		t.Fatalf("%s", b)
	}
	if out.Outages.Count != 2 || out.Outages.Minutes != 12 || out.Outages.Items[0].Minutes != nil || out.Outages.Items[1].From != "08:00" || out.Outages.Items[1].Date != "1994-03-15" {
		t.Fatalf("%+v", out.Outages)
	}
	// Đối chiếu lượt bàn và đơn giao với phép đếm thẳng của hai ngày đã xong.
	var luot, giao, coHen, muon int64
	if err := tx.QueryRow(ctx, `SELECT (SELECT count(*) FROM bill b JOIN table_session_member m ON m.table_session_id = b.table_session_id WHERE b.sale_date BETWEEN '1994-03-14' AND '1994-03-15'),
	  count(*), count(o.customer_needed_at), count(*) FILTER (WHERE b.booked_at > o.customer_needed_at)
	  FROM bill b JOIN sales_order o ON o.id = b.sales_order_id WHERE o.handover_code = 'door_delivery' AND b.sale_date BETWEEN '1994-03-14' AND '1994-03-15'`).Scan(&luot, &giao, &coHen, &muon); err != nil {
		t.Fatal(err)
	}
	if luot == 0 || giao == 0 || out.Tables.Turns != luot || out.Deliveries.Orders != giao || out.Deliveries.TimedOrders > coHen || out.Deliveries.LateOrders > muon {
		t.Fatalf("%+v %+v; đếm thẳng %d %d %d %d", out.Tables, out.Deliveries, luot, giao, coHen, muon)
	}
	b, _ := json.Marshal(out)
	t.Logf("%s", b)
}

// Bàn, giờ ngồi, lúc kín và đơn giao trên dữ liệu dựng riêng, để từng con số có thể tính tay.
func TestI021_LuotBanGiaoHenTinhTay(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	runFixture(t, tx, `SET CONSTRAINTS ALL DEFERRED;
CREATE FUNCTION pg_temp.t_ban(ban bigint, vao timestamptz, ra timestamptz) RETURNS void LANGUAGE plpgsql AS $$
DECLARE s bigint;
BEGIN
 INSERT INTO table_session(status,created_at) VALUES('closed',vao) RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id,session_closed,created_at) VALUES(s,ban,true,vao);
 INSERT INTO bill(table_session_id,sale_date,due_vnd,cash_vnd,transfer_vnd,debt_vnd,booked_at) VALUES(s,'1994-05-02',1000,1000,0,0,ra);
END $$;
CREATE FUNCTION pg_temp.t_giao(dat timestamptz, hen timestamptz, xong timestamptz) RETURNS void LANGUAGE plpgsql AS $$
DECLARE o bigint;
BEGIN
 INSERT INTO sales_order(channel_code,status,handover_code,customer_phone,delivery_address,customer_needed_at,submission_code,created_at)
 VALUES('delivery','completed','door_delivery','0912345678','x',hen,gen_random_uuid()::text,dat) RETURNING id INTO o;
 INSERT INTO bill(sales_order_id,sale_date,due_vnd,cash_vnd,transfer_vnd,debt_vnd,booked_at) VALUES(o,'1994-05-02',1000,1000,0,0,xong);
END $$;
DO $$
DECLARE a bigint; b bigint;
BEGIN
 INSERT INTO person(display_name) VALUES('tky21') RETURNING id INTO a;
 PERFORM set_config('shop.actor_person_id',a::text,true), set_config('shop.revision_reason','thử',true);
 UPDATE dining_table SET created_at = '1994-06-01+07';
 INSERT INTO dining_table(label,created_at) VALUES('tky21 a','1994-01-01+07') RETURNING id INTO a;
 INSERT INTO dining_table(label,created_at) VALUES('tky21 b','1994-01-01+07') RETURNING id INTO b;
 -- Hai bàn: a 06:50–07:20 và 08:59:59–09:30, b 07:00–07:30. Cùng kín 07:00–07:20 là 20 phút. Một lượt gõ bù hôm sau.
 PERFORM pg_temp.t_ban(a,'1994-05-02T06:50+07','1994-05-02T07:20+07'); PERFORM pg_temp.t_ban(b,'1994-05-02T07:00+07','1994-05-02T07:30+07');
 PERFORM pg_temp.t_ban(a,'1994-05-02T08:59:59+07','1994-05-02T09:29:59+07'); PERFORM pg_temp.t_ban(b,'1994-05-03T08:00+07','1994-05-02T08:01+07');
 -- Đúng hẹn tới đúng giây; muộn một giây; không hẹn; đặt 07:30 hẹn 09:00; gõ bù hôm sau.
 PERFORM pg_temp.t_giao('1994-05-02T06:00+07','1994-05-02T06:40+07','1994-05-02T06:40+07'); PERFORM pg_temp.t_giao('1994-05-02T06:00+07','1994-05-02T06:40+07','1994-05-02T06:40:01+07');
 PERFORM pg_temp.t_giao('1994-05-02T06:00+07',NULL,'1994-05-02T06:40+07'); PERFORM pg_temp.t_giao('1994-05-02T07:30+07','1994-05-02T09:00+07','1994-05-02T08:50+07');
 PERFORM pg_temp.t_giao('1994-05-03T06:00+07','1994-05-02T06:40+07','1994-05-02T06:41+07');
END $$;`)
	ban, giao, _, err := newRepository(tx).docChayBan(ctx, "1994-05-02", "1994-05-02")
	if err != nil {
		t.Fatal(err)
	}
	if b := ban["1994-05-02"]; b != (soBanNgay{soBan: 2, luot: 4, luotRo: 3, giayNgoi: 3 * 1800, luotDong: 2, giayKin: 1200}) {
		t.Fatalf("%+v", b)
	}
	if g := giao["1994-05-02"]; g != (ngayGiao{don: 5, coHen: 3, muon: 1, henSau: 1}) {
		t.Fatalf("%+v", g)
	}
}
