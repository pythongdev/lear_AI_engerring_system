// SMN-18 — đổi tên lựa chọn: lượt gọi sau thấy tên mới, đơn cũ giữ tên đã chụp, tiền và mức trong combo đứng yên (I-009).
package don_test

import (
	"fmt"
	"net/http"
	"testing"

	"github.com/jackc/pgx/v5"
)

func TestI009_DoiTenLuaChonDonCuGiuTen(t *testing.T) {
	c := dungBan(t)
	k := c.comboThat(t)
	id := k.chon[0]
	cu := c.docChu(t, "SELECT name FROM shop.menu_option WHERE id=$1", id)
	moi := cu + " mới " + t.Name()
	doi := func(ten any, lyDo string, nguoi int64) traLoi {
		st, b := c.goi(t, "PUT", fmt.Sprintf("/menu-options/%d", id), nguoi, map[string]any{"name": ten, "reason": lyDo})
		return traLoi{status: st, body: b}
	}
	t.Cleanup(func() { canDat(t, doi(cu, "test: trả tên cũ", c.chu), http.StatusOK) })
	combo := map[string]any{"menu_combo_id": k.id, "quantity": 1, "is_takeaway": false, "portions": []any{map[string]any{"menu_item_id": k.mon, "quantity": 2, "option_ids": k.chon}}}
	goi := func() (int64, float64) {
		r := c.datHo(t, c.quay, c.banMoi(t, "bàn "+dauLanGui(t)), dauLanGui(t), combo)
		canDat(t, r, http.StatusCreated)
		return r.so(t, "sales_order_id"), r.body["total_vnd"].(float64)
	}
	ten := func(don int64) string {
		return c.docChu(t, `SELECT string_agg(DISTINCT p.option_name, ',') FROM shop.order_line_option p JOIN shop.order_line l ON l.id=p.order_line_id
			WHERE l.sales_order_id=$1 AND p.menu_option_id=$2`, don, id)
	}
	bep := func(ten string) (n int) { // màn Vận hành đọc tên đã chụp
		_, b := c.goi(t, "GET", "/service-board", c.quay, nil)
		for _, p := range b["sessions"].([]any) {
			for _, x := range p.(map[string]any)["items"].([]any) {
				for _, o := range x.(map[string]any)["options"].([]any) {
					if o.(map[string]any)["option_name"] == ten {
						n++
					}
				}
			}
		}
		return
	}
	donCu, tien := goi()
	bepCu := bep(cu)
	canMa(t, doi(moi, " ", c.chu), http.StatusBadRequest, "invalid_request", "reason")
	canMa(t, doi("  ", "x", c.chu), http.StatusBadRequest, "invalid_request", "name")
	canMa(t, doi(moi, "x", c.quay), http.StatusForbidden, "owner_only", "")
	canDat(t, doi(" "+moi+" ", "gõ sai", c.chu), http.StatusOK)
	donMoi, tienMoi := goi()
	if ten(donCu) != cu || ten(donMoi) != moi || tien != tienMoi {
		t.Fatalf("đơn cũ %q (muốn %q), đơn mới %q (muốn %q), tiền %v → %v", ten(donCu), cu, ten(donMoi), moi, tien, tienMoi)
	}
	if bep(cu) != bepCu || bep(moi) == 0 {
		t.Fatalf("Vận hành: %d thứ tên cũ (trước %d), %d thứ tên mới", bep(cu), bepCu, bep(moi))
	}
	// A2: trùng tên trong nhóm, kể cả lựa chọn đã ẩn.
	an := "test-ẩn · " + t.Name()
	if err := c.coVet(func(tx pgx.Tx) error {
		_, e := tx.Exec(c.ctx, `INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd,hidden_at,hidden_by_person_id) SELECT option_group_id,$2,0,now(),$3 FROM shop.menu_option WHERE id=$1`, id, an, c.chu)
		return e
	}); err != nil {
		t.Fatal(err)
	}
	canMa(t, doi(an, "x", c.chu), http.StatusConflict, "menu_option_name_taken", "")
	st, b := c.goi(t, "PUT", "/menu-options/9000000000", c.chu, map[string]any{"name": "x", "reason": "x"})
	canMa(t, traLoi{status: st, body: b}, http.StatusNotFound, "menu_option_not_found", "")
}
