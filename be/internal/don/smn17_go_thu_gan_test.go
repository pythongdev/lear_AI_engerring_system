// SMN-17 — gỡ được thứ gắn nhầm (ADR-190 điểm 11): lượt gọi sau theo món mới, đơn đã gọi và đơn nhập bù giữ món lúc ấy.
package don_test

import (
	"errors"
	"fmt"
	"net/http"
	"sync"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// datTP gửi cả lần lưu của Bếp làm: cap là cặp (thành phần, số phần), 0 là gỡ.
func (c canh) datTP(t *testing.T, mon any, cap ...int64) traLoi {
	t.Helper()
	var ds []any
	for i := 0; i < len(cap); i += 2 {
		ds = append(ds, map[string]any{"menu_component_id": cap[i], "quantity": cap[i+1]})
	}
	st, body := c.goi(t, "PUT", fmt.Sprintf("/menu-items/%d/components", mon), c.chu, map[string]any{"components": ds, "reason": "gắn nhầm"})
	return traLoi{status: st, body: body}
}

func (c canh) viecCuaTP(t *testing.T, don, tp int64) int64 {
	t.Helper()
	return c.docSo(t, `SELECT count(*) FROM shop.station_job j JOIN shop.order_line_component x ON x.id=j.order_line_component_id
		WHERE j.sales_order_id=$1 AND x.menu_component_id=$2`, don, tp)
}

func TestI009_GoThanhPhanDonCuGiuNguyen(t *testing.T) {
	c := dungBan(t)
	mon := c.monThuSuat(t, 5000, true, true)
	id := mon["menu_item_id"]
	bo := c.docSo(t, `SELECT max(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	con := c.docSo(t, `SELECT min(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	r := c.datHo(t, c.quay, c.banMoi(t, "bàn"), dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	cu, phienCu := r.so(t, "sales_order_id"), r.so(t, "table_session_id")
	anh := c.anhDong(t, cu)

	canDat(t, c.datTP(t, id, bo, 0), http.StatusOK)
	canDat(t, c.datTP(t, id, bo, 0), http.StatusOK) // bấm lần hai không đổi gì
	if x := c.docSo(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='menu_item_component'
		AND target_row IN (SELECT id FROM shop.menu_item_component WHERE menu_item_id=$1)`, id); x != 1 {
		t.Fatalf("hai lần bấm để %d vết, muốn 1", x)
	}
	if c.anhDong(t, cu) != anh || c.viecCuaTP(t, cu, bo) != 1 {
		t.Fatalf("đơn đã gọi bị đổi sau khi gỡ thành phần")
	}
	c.phucVuHet(t, c.quay, cu)
	c.tienBangVanHanh(t, phienCu, 10000)

	r = c.datHo(t, c.quay, c.banMoi(t, "bàn sau"), dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	moi := r.so(t, "sales_order_id")
	if r.so(t, "total_vnd") != 5000 || c.viecCuaTP(t, moi, bo) != 0 || c.viecCuaTP(t, moi, con) != 1 {
		t.Fatalf("lượt gọi sau vẫn còn thứ đã gỡ: %v", r.body)
	}
	// A3: thành phần cuối cùng thì không gỡ được.
	st := c.datTP(t, id, con, 0)
	canMa(t, st, http.StatusConflict, "menu_item_needs_component", "")
	// Gắn lại là một dòng mới, dòng đã rút còn nguyên.
	canDat(t, c.datTP(t, id, bo, 2), http.StatusOK)
	r = c.datHo(t, c.quay, c.banMoi(t, "bàn cuối"), dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	if r.so(t, "total_vnd") != 15000 {
		t.Fatalf("gắn lại hai phần: %v", r.body)
	}
	if x := c.docSo(t, `SELECT count(*) FROM shop.menu_item_component WHERE menu_item_id=$1 AND menu_component_id=$2`, id, bo); x != 2 {
		t.Fatalf("muốn hai dòng (một đã rút), có %d", x)
	}
}

// A2 — tiền: đơn nhập bù tính theo món đúng lúc bán. Kiểm hai bên của đúng mốc gỡ, cả thành phần lẫn nhóm lựa chọn.
func TestI009_NhapBuQuaMocGo(t *testing.T) {
	n := dungTien(t)
	mon := n.monThuSuat(t, 3000, true, true)
	id := mon["menu_item_id"]
	bo := n.docSo(t, `SELECT max(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	nhom := n.id(t, "INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id", t.Name())
	rau := n.id(t, "INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd,is_default) VALUES ($1,'rau',700,true) RETURNING id", nhom)
	// Phụ thu chỉ nhân theo phần nhận nhân, nên phần còn lại phải nhận nhân thì mốc gỡ nhóm mới đổi tiền.
	n.coVetSua(t, `UPDATE shop.menu_component SET takes_filling=true WHERE id=(SELECT min(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1)`, id)
	nhan := n.id(t, "INSERT INTO shop.option_group(name,chooses_filling) VALUES ($1,true) RETURNING id", t.Name()+" nhân")
	chay := n.id(t, "INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd,is_default) VALUES ($1,'chay',0,true) RETURNING id", nhan)
	n.id(t, "INSERT INTO shop.menu_item_option_group(menu_item_id,option_group_id) VALUES ($1,$2), ($1,$3) RETURNING 1", id, nhom, nhan)
	canDat(t, n.datTP(t, id, bo, 0), http.StatusOK)
	n.suaMenu(t, n.chu, "PUT", fmt.Sprintf("/menu-items/%d/option-groups", id), map[string]any{"detach": []int64{nhom}, "reason": "nhầm"})
	moc := func(bang string) (luc time.Time) {
		t.Helper()
		if err := n.owner.QueryRow(n.ctx, `SELECT max(r.revised_at) FROM shop.record_revision r WHERE r.target_table_code=$1 AND r.target_row IN
			(SELECT x.id FROM shop.`+bang+` x WHERE x.menu_item_id=$2)`, bang, id).Scan(&luc); err != nil {
			t.Fatal(err)
		}
		return
	}
	goTP, goNhom := moc("menu_item_component"), moc("menu_item_option_group")
	for _, ca := range []struct {
		ten  string
		luc  time.Time
		chon []int64
		gia  int64
	}{
		{"ngay trước lúc gỡ thành phần", goTP.Add(-time.Microsecond), []int64{rau, chay}, 6700},
		{"đúng lúc gỡ thành phần", goTP, []int64{rau, chay}, 3700},
		{"ngay trước lúc gỡ nhóm", goNhom.Add(-time.Microsecond), []int64{rau, chay}, 3700},
		{"đúng lúc gỡ nhóm", goNhom, []int64{chay}, 3000},
	} {
		t.Run(ca.ten, func(t *testing.T) {
			r := n.nhapBuMot(t, ca.luc, map[string]any{"menu_item_id": id, "quantity": 1, "option_ids": ca.chon}, ca.gia)
			canDat(t, r, http.StatusCreated)
			if r.so(t, "due_vnd") != ca.gia {
				t.Fatalf("tính %v, muốn %d", r.body, ca.gia)
			}
		})
	}
}

// A5 — hỏng một vế thì không vế nào ghi.
func TestI010_BepLamLuuMotLan(t *testing.T) {
	c := dungBan(t)
	id := c.monThuSuat(t, 5000, true, true)["menu_item_id"]
	a := c.docSo(t, `SELECT min(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	b := c.docSo(t, `SELECT max(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	khongTram := c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,false) RETURNING id", t.Name()+" không trạm")
	nhan := c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,true) RETURNING id", t.Name()+" nhân")
	c.id(t, "INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,'quay') RETURNING id", nhan)
	anh := func() string {
		return c.docChu(t, `SELECT string_agg(menu_component_id||':'||quantity||':'||(retired_at IS NOT NULL), ',' ORDER BY id) FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	}
	truoc := anh()
	canMa(t, c.datTP(t, id, a, 3, b, 0, khongTram, 1), http.StatusBadRequest, "invalid_request", "components[2].menu_component_id")
	canMa(t, c.datTP(t, id, a, 3, b, 0, nhan, 1), http.StatusBadRequest, "invalid_request", "components[2].menu_component_id")
	canMa(t, c.datTP(t, id, a, 3, 9000000000, 1), http.StatusNotFound, "menu_component_not_found", "")
	canMa(t, c.datTP(t, id, a, 0, b, 0), http.StatusConflict, "menu_item_needs_component", "")
	if anh() != truoc {
		t.Fatalf("bị từ chối mà món đổi: %s → %s", truoc, anh())
	}
	moi := c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,2000,false) RETURNING id", t.Name()+" mới")
	c.id(t, "INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,'quay') RETURNING id", moi)
	canDat(t, c.datTP(t, id, a, 3, b, 0, moi, 2), http.StatusOK)
	if x := c.docSo(t, `SELECT count(DISTINCT reason) FROM shop.record_revision WHERE target_table_code='menu_item_component'
		AND target_row IN (SELECT id FROM shop.menu_item_component WHERE menu_item_id=$1)`, id); x != 1 {
		t.Fatalf("một lần lưu để %d lý do", x)
	}
	r := c.datHo(t, c.quay, c.banMoi(t, "bàn"), dauLanGui(t), map[string]any{"menu_item_id": id, "quantity": 1, "option_ids": []int64{}, "is_takeaway": false})
	canDat(t, r, http.StatusCreated)
	if r.so(t, "total_vnd") != 3*5000+2*2000 {
		t.Fatalf("giá sau một lần lưu: %v", r.body)
	}
}

// Hai người cùng gỡ, mỗi người một thành phần của món hai thành phần: một người được, người kia bị giữ lại, món không bao giờ rỗng.
func TestI010_HaiNguoiCungGo(t *testing.T) {
	c := dungBan(t)
	for range 5 {
		mon := c.id(t, "INSERT INTO shop.menu_item(name) VALUES ($1) RETURNING id", fmt.Sprint(t.Name(), time.Now().UnixNano()))
		var tp [2]int64
		for i := range tp {
			tp[i] = c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,false) RETURNING id", fmt.Sprint(t.Name(), i, time.Now().UnixNano()))
			c.id(t, "INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,'quay') RETURNING id", tp[i])
			c.id(t, "INSERT INTO shop.menu_item_component(menu_item_id,menu_component_id,quantity) VALUES ($1,$2,1) RETURNING id", mon, tp[i])
		}
		var ma [2]int
		var wg sync.WaitGroup
		for i := range tp {
			wg.Go(func() { ma[i] = c.datTP(t, mon, tp[i], 0).status })
		}
		wg.Wait()
		if ma[0]+ma[1] != 200+409 {
			t.Fatalf("hai người cùng gỡ ⇒ %v", ma)
		}
	}
	// Ghi thẳng, không qua cửa, thì database vẫn giữ dòng cuối.
	mon := c.monThuSuat(t, 1000, true)["menu_item_id"]
	for bang, sql := range map[string]string{
		"menu_item_active_component_check":    `UPDATE shop.menu_item_component SET retired_at=clock_timestamp() WHERE menu_item_id=$1`,
		"menu_component_active_station_check": `UPDATE shop.menu_component_station SET retired_at=clock_timestamp() WHERE menu_component_id IN (SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1)`,
	} {
		if err := c.coVet(func(tx pgx.Tx) error { _, e := tx.Exec(c.ctx, sql, mon); return e }); !tenRangBuoc(err, bang) {
			t.Fatalf("muốn %s, nhận %v", bang, err)
		}
	}
}

// Tiền: đơn vào giữa lúc thành phần A đang được đổi thành B thì mọi dòng tính một món, không cộng cả A lẫn B. Lần lưu đợi một giao dịch
// giữ món, đơn đợi một giao dịch giữ phiên bàn, nên giờ của đơn rơi đúng giữa lúc lần lưu bắt đầu và lúc nó gỡ thật.
func TestI009_DoiThanhPhanTrungLucDatDon(t *testing.T) {
	c := dungBan(t)
	mon := c.monThuSuat(t, 5000, true)
	id := mon["menu_item_id"]
	cu := c.docSo(t, `SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1`, id)
	moi := c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,7000,false) RETURNING id", t.Name()+" mới")
	c.id(t, "INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,'quay') RETURNING id", moi)
	ban := c.banMoi(t, "bàn")
	r := c.datHo(t, c.quay, ban, dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	giu := func(sql string, ma any) pgx.Tx {
		t.Helper()
		tx, err := c.pool.Begin(c.ctx)
		if err == nil {
			_, err = tx.Exec(c.ctx, sql, ma)
		}
		if err != nil {
			t.Fatal(err)
		}
		return tx
	}
	giuMon := giu("SELECT 1 FROM shop.menu_item WHERE id=$1 FOR KEY SHARE", id)
	defer giuMon.Rollback(c.ctx)
	giuPhien := giu("SELECT 1 FROM shop.table_session WHERE id=$1 FOR UPDATE", r.so(t, "table_session_id"))
	defer giuPhien.Rollback(c.ctx)
	var doi, don traLoi
	cho := func(n int64) { // đủ n câu đang đợi khoá thì đi tiếp, không đoán bằng giờ
		t.Helper()
		for het := time.Now().Add(2 * time.Second); c.docSo(t, `SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND wait_event_type='Lock'`) < n; time.Sleep(5 * time.Millisecond) {
			if time.Now().After(het) {
				t.Fatalf("không đủ %d câu đợi khoá: %s · %v", n, c.docChu(t, `SELECT string_agg(usename||'|'||state||'|'||coalesce(wait_event_type,'-')||'|'||left(query,60), E'\\n') FROM pg_stat_activity WHERE datname=current_database()`), don)
			}
		}
	}
	var wg sync.WaitGroup
	wg.Go(func() { doi = c.datTP(t, id, cu, 0, moi, 1) })
	cho(1)
	hai := map[string]any{"menu_item_id": id, "quantity": 2, "option_ids": []int64{}, "is_takeaway": true}
	wg.Go(func() { don = c.datHo(t, c.quay, ban, dauLanGui(t), mon, hai) })
	cho(2)
	if err := giuMon.Commit(c.ctx); err != nil {
		t.Fatal(err)
	}
	cho(1)
	for het := time.Now().Add(5 * time.Second); c.docSo(t, `SELECT count(*) FROM shop.menu_item_component WHERE menu_item_id=$1`, id) < 2 && time.Now().Before(het); {
		time.Sleep(5 * time.Millisecond) // lần lưu ghi xong rồi mới thả đơn
	}
	if err := giuPhien.Commit(c.ctx); err != nil {
		t.Fatal(err)
	}
	wg.Wait()
	canDat(t, doi, http.StatusOK)
	canDat(t, don, http.StatusCreated)
	if x := c.docSo(t, `SELECT sum(line_total_vnd) FROM shop.order_line WHERE sales_order_id=$1`, don.so(t, "sales_order_id")); x != 3*5000 {
		t.Fatalf("đơn đặt trước lúc gỡ tính %d, muốn %d (ba phần món cũ)", x, 3*5000)
	}
	if n := c.docSo(t, `SELECT count(*) FROM shop.menu_item_component m JOIN shop.menu_item_component b ON b.menu_item_id=m.menu_item_id AND b.retired_at IS NOT NULL
		JOIN shop.record_revision r ON r.target_table_code='menu_item_component' AND r.target_row=b.id AND r.revised_at=m.created_at WHERE m.menu_item_id=$1`, id); n != 1 {
		t.Fatal("thành phần mới không nối đúng mốc vết gỡ của thành phần cũ")
	}
	r = c.datHo(t, c.quay, c.banMoi(t, "bàn sau"), dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	if r.so(t, "total_vnd") != 7000 {
		t.Fatalf("lượt gọi sau: %v", r.body)
	}
}

// A7 — trạm.
func TestI004_GoTramGanNham(t *testing.T) {
	c := dungBan(t)
	mon := c.monThuSuat(t, 5000, true)
	tp := c.docSo(t, `SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1`, mon["menu_item_id"])
	path := fmt.Sprintf("/menu-components/%d/stations", tp)
	dat := func(gan, bo []string) traLoi {
		st, b := c.goi(t, "PUT", path, c.chu, map[string]any{"attach": gan, "detach": bo, "reason": "gắn nhầm trạm"})
		return traLoi{status: st, body: b}
	}
	viec := func(don int64) string {
		return c.docChu(t, `SELECT string_agg(station_code, ',' ORDER BY station_code) FROM shop.station_job WHERE sales_order_id=$1 AND order_line_component_id IS NOT NULL`, don)
	}
	goi := func() (int64, int64) {
		r := c.datHo(t, c.quay, c.banMoi(t, "bàn "+dauLanGui(t)), dauLanGui(t), mon)
		canDat(t, r, http.StatusCreated)
		return r.so(t, "sales_order_id"), r.so(t, "table_session_id")
	}
	canDat(t, dat([]string{"gap_banh"}, nil), http.StatusOK)
	cu, phien := goi()
	canDat(t, dat(nil, []string{"gap_banh"}), http.StatusOK)
	canDat(t, dat(nil, []string{"gap_banh"}), http.StatusOK)
	moi, _ := goi()
	if viec(cu) != "gap_banh,quay" || viec(moi) != "quay" {
		t.Fatalf("việc đơn cũ %q, đơn mới %q", viec(cu), viec(moi))
	}
	c.phucVuHet(t, c.quay, cu)
	c.tienBangVanHanh(t, phien, 5000)
	canMa(t, dat(nil, []string{"quay"}), http.StatusConflict, "menu_component_needs_station", "")
	// Đổi trạm trong một lần lưu: gỡ trạm duy nhất, gắn trạm khác.
	canDat(t, dat([]string{"trang_banh"}, []string{"quay"}), http.StatusOK)
	cuoi, _ := goi()
	if viec(cuoi) != "trang_banh" {
		t.Fatalf("sau khi đổi trạm, việc ở %q", viec(cuoi))
	}
	if x := c.docSo(t, `SELECT count(*) FROM shop.menu_component_station WHERE menu_component_id=$1`, tp); x != 3 {
		t.Fatalf("muốn ba dòng trạm (hai đã rút), có %d", x)
	}
}

func (c canh) coVetSua(t *testing.T, sql string, args ...any) {
	t.Helper()
	if err := c.coVet(func(tx pgx.Tx) error { _, e := tx.Exec(c.ctx, sql, args...); return e }); err != nil {
		t.Fatal(err)
	}
}

func tenRangBuoc(err error, ten string) bool {
	var pg *pgconn.PgError
	return errors.As(err, &pg) && pg.ConstraintName == ten
}

func (n tien) nhapBuMot(t *testing.T, luc time.Time, dong map[string]any, tien int64) traLoi {
	t.Helper()
	var ngay string
	if err := n.owner.QueryRow(n.ctx, "SELECT ($1::timestamptz AT TIME ZONE $2)::date::text", luc, testhelper.ShopTZ(t)).Scan(&ngay); err != nil {
		t.Fatal(err)
	}
	if n.docSo(t, "SELECT count(*) FROM shop.paper_ledger WHERE sale_date = $1::date", ngay) == 0 {
		canDat(t, khaiGiay(t, n, n.quay, ngay, 50), http.StatusCreated)
	}
	viTri := n.docSo(t, `SELECT coalesce(max(b.paper_position), 0) + 1 FROM shop.bill b
		JOIN shop.paper_ledger l ON l.id = b.paper_ledger_id WHERE l.sale_date = $1::date`, ngay)
	body := map[string]any{"paper_position": viTri, "sold_at": luc.Format(time.RFC3339Nano), "kind": "takeaway",
		"items": []any{dong}, "cash_vnd": 0, "transfer_vnd": tien, "debt_vnd": 0}
	for k, v := range lienHeHotlineLay() {
		body[k] = v
	}
	return n.nhapBu(t, n.quay, ngay, body)
}
