// SMN-01 — món chủ quán vừa thêm phải tới bếp, và chưa làm thì chưa tính tiền. Lỗi cũ: thành phần không trạm nên không việc nào sinh ra,
// còn phép cộng tiền coi nó đã ra bàn. Đi hết đường thật: thêm món, gọi, xem việc hai trạm, tính tiền, làm, ra bàn, tính lại.
package don_test

import (
	"fmt"
	"net/http"
	"sync"
	"testing"
	"time"
)

func TestI004_MonMoiThemXuongBepVaChuaRaThiChuaTinhTien(t *testing.T) {
	c := dungBan(t)
	dm := c.id(t, `INSERT INTO shop.menu_category(name,person_id) VALUES ($1,$2) RETURNING id`, t.Name(), c.chu)
	r := c.post(t, "/menu-items", c.chu, map[string]any{"name": t.Name(), "menu_category_id": dm, "components": []any{
		map[string]any{"name": t.Name() + " bánh", "base_price_vnd": 7000, "quantity": 2, "takes_filling": false, "station_codes": []string{"trang_banh", "gap_banh"}}}})
	canDat(t, r, http.StatusCreated)
	mon := r.so(t, "menu_item_id")
	c.donMonTest(t, mon, c.chu)
	goi := map[string]any{"menu_item_id": mon, "quantity": 1, "option_ids": []int64{}, "is_takeaway": false}
	canMa(t, c.datHo(t, c.quay, c.banMoi(t, "bàn chưa bán"), dauLanGui(t), goi), http.StatusConflict, "menu_item_discontinued", "lines[0].menu_item_id")
	canDat(t, c.post(t, fmt.Sprintf("/menu-items/%d/resumption", mon), c.chu, map[string]any{}), http.StatusOK)
	r = c.datHo(t, c.quay, c.banMoi(t, "bàn"), dauLanGui(t), map[string]any{"menu_item_id": mon, "quantity": 1, "option_ids": []int64{}, "is_takeaway": false})
	canDat(t, r, http.StatusCreated)
	don, phien := r.so(t, "sales_order_id"), r.so(t, "table_session_id")
	for _, tram := range []string{"trang_banh", "gap_banh"} {
		if x := c.docSo(t, `SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND station_code=$2 AND order_line_component_id IS NOT NULL`, don, tram); x != 2 {
			t.Fatalf("trạm %s có %d việc, muốn 2", tram, x)
		}
	}
	c.tienBangVanHanh(t, phien, 0)
	c.phucVuHet(t, c.quay, don)
	c.tienBangVanHanh(t, phien, 14000)
}

// Gắn trạm đầu tiên cho thành phần đang nằm trên bàn thì phần ấy không có việc nào để đánh dấu đã ra: tiền về 0 mãi. Phải chờ bàn xong.
func TestI002_GanTramDauTienChoBanDangMoXong(t *testing.T) {
	c := dungBan(t)
	mon := c.monThuSuat(t, 5000, false)
	tp := c.docSo(t, `SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1`, mon["menu_item_id"])
	path, body := fmt.Sprintf("/menu-components/%d/stations", tp), map[string]any{"station_codes": []string{"quay"}, "reason": "quên gắn"}
	r := c.datHo(t, c.quay, c.banMoi(t, "bàn"), dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	phien := r.so(t, "table_session_id")
	c.tienBangVanHanh(t, phien, 5000)
	canMa(t, c.post(t, path, c.chu, body), http.StatusConflict, "menu_component_in_open_order", "")
	c.tienBangVanHanh(t, phien, 5000)
	canDat(t, c.tinhTien(t, c.quay, phien), http.StatusOK)
	canDat(t, c.dongPhien(t, c.quay, phien, 5000, 0, 0, ""), http.StatusCreated)
	canDat(t, c.post(t, path, c.chu, body), http.StatusCreated)

	// Từ đây thành phần đã có trạm: gắn thêm trạm thứ hai lúc bàn đang ăn thì được, đơn cũ giữ việc cũ.
	r = c.datHo(t, c.quay, c.banMoi(t, "bàn hai"), dauLanGui(t), mon)
	canDat(t, r, http.StatusCreated)
	canDat(t, c.post(t, path, c.chu, map[string]any{"station_codes": []string{"gap_banh"}, "reason": "thêm trạm"}), http.StatusCreated)
	c.phucVuHet(t, c.quay, r.so(t, "sales_order_id"))
	c.tienBangVanHanh(t, r.so(t, "table_session_id"), 5000)
}

// Bấm gắn trạm đúng lúc khách đặt món: hoặc đơn thấy trạm, hoặc lần gắn bị từ chối. Không có ca đơn không việc mà thành phần có trạm.
func TestI004_GanTramCungLucDatMon(t *testing.T) {
	c := dungBan(t)
	mon := c.monThuSuat(t, 5000, false)
	tp := c.docSo(t, `SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1`, mon["menu_item_id"])
	ban := c.banMoi(t, "bàn")
	var dat, gan traLoi
	var wg sync.WaitGroup
	dau := dauLanGui(t)
	wg.Go(func() { dat = c.datHo(t, c.quay, ban, dau, mon) })
	wg.Go(func() {
		gan = c.post(t, fmt.Sprintf("/menu-components/%d/stations", tp), c.chu, map[string]any{"station_codes": []string{"quay"}, "reason": "quên"})
	})
	wg.Wait()
	canDat(t, dat, http.StatusCreated)
	viec := c.docSo(t, `SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND order_line_component_id IS NOT NULL`, dat.so(t, "sales_order_id"))
	if (gan.status == http.StatusCreated) != (viec == 1) {
		t.Fatalf("gắn trạm ⇒ %d mà đơn có %d việc", gan.status, viec)
	}
}

// Lượt đặt món giữ khoá ngoại (KEY SHARE) trên thành phần tới khi commit; gắn trạm phải chờ nó, không thì đơn ra đời không việc mà thành phần có trạm.
func TestI004_GanTramChoLuotDatDangGhi(t *testing.T) {
	c := dungBan(t)
	mon := c.monThuSuat(t, 5000, false)
	tp := c.docSo(t, `SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1`, mon["menu_item_id"])
	tx, err := c.owner.Begin(c.ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = tx.Rollback(c.ctx) }()
	if _, err = tx.Exec(c.ctx, `SELECT 1 FROM shop.menu_component WHERE id=$1 FOR KEY SHARE`, tp); err != nil {
		t.Fatal(err)
	}
	xong := make(chan traLoi, 1)
	go func() {
		xong <- c.post(t, fmt.Sprintf("/menu-components/%d/stations", tp), c.chu, map[string]any{"station_codes": []string{"quay"}, "reason": "quên"})
	}()
	select {
	case r := <-xong:
		t.Fatalf("gắn trạm không chờ lượt đặt đang ghi: %d", r.status)
	case <-time.After(700 * time.Millisecond):
	}
	if err = tx.Commit(c.ctx); err != nil {
		t.Fatal(err)
	}
	canDat(t, <-xong, http.StatusCreated)
}
