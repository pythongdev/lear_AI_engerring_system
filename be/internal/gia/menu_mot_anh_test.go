// SMN-19: đọc menu là nhiều câu; chủ quán lưu xen giữa thì cả lượt đọc vẫn phải theo một bản menu. Trước đây lượt đọc ấy
// trả 409 menu_option_hidden cho khách, mã mà hợp đồng GET /menu không có, hoặc trộn giá cũ với giá mới.
package gia_test

import (
	"net/http"
	"reflect"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
)

func TestI013_MenuLaMotBanDuChuQuanLuuXenGiua(t *testing.T) {
	k := dung(t)
	m := k.dungCombo(t)
	doc := func() traVe { return k.goi(t, "GET", "/menu", nil) }
	truoc := doc()
	if truoc.status != http.StatusOK {
		t.Fatalf("GET /menu: %d %v", truoc.status, truoc.body)
	}
	xong := make(chan traVe, 1)
	// Khoá sổ sửa: câu tính giá đầu tiên của lượt đọc phải đứng chờ, đúng lúc ấy lần ẩn lựa chọn được ghi xong.
	if err := k.coVet(func(tx pgx.Tx) error {
		if _, err := tx.Exec(k.ctx, `UPDATE shop.menu_option SET hidden_at = now(), hidden_by_person_id = shop.actor_person_id() WHERE id = $1`, m.chay); err != nil {
			return err
		}
		if _, err := tx.Exec(k.ctx, `UPDATE shop.menu_option SET surcharge_vnd = 3000 WHERE id = $1`, m.thit); err != nil {
			return err
		}
		if _, err := tx.Exec(k.ctx, `LOCK TABLE shop.record_revision IN ACCESS EXCLUSIVE MODE`); err != nil {
			return err
		}
		go func() { xong <- doc() }()
		for het := time.Now().Add(4 * time.Second); ; time.Sleep(10 * time.Millisecond) {
			var cho bool
			if err := tx.QueryRow(k.ctx, `SELECT EXISTS (SELECT 1 FROM pg_locks WHERE relation = 'shop.record_revision'::regclass AND NOT granted)`).Scan(&cho); err != nil {
				return err
			}
			if cho {
				return nil
			}
			if time.Now().After(het) {
				t.Fatal("lượt đọc menu không chạm tới câu tính giá")
			}
		}
	}); err != nil {
		t.Fatal(err)
	}
	giua := <-xong
	if giua.status != http.StatusOK {
		t.Fatalf("GET /menu lúc chủ quán đang lưu: %d %v", giua.status, giua.body)
	}
	if !reflect.DeepEqual(giua.body, truoc.body) {
		t.Fatal("lượt đọc bắt đầu trước lần lưu phải trả trọn bản menu cũ, không trộn hai bản")
	}
	if sau := doc(); sau.status != http.StatusOK || reflect.DeepEqual(sau.body, truoc.body) {
		t.Fatalf("lượt đọc sau lần lưu phải thấy bản mới: %d", sau.status)
	}
}

// SMN-19 (nợ của SMN-14): món đã rút khỏi combo không còn trên menu, và ngừng bán nó không làm combo mất.
func TestI034_MenuBoMonDaRutKhoiCombo(t *testing.T) {
	k := dung(t)
	m := k.dungCombo(t)
	if err := k.coVet(func(tx pgx.Tx) error {
		if _, err := tx.Exec(k.ctx, `UPDATE shop.menu_combo_item SET retired_at = now() WHERE id = $1`, m.ciTrung); err != nil {
			return err
		}
		_, err := tx.Exec(k.ctx, `UPDATE shop.menu_item SET discontinued_at = now() WHERE id = $1`, m.trung)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	r := k.goi(t, "GET", "/menu", nil)
	if r.status != http.StatusOK {
		t.Fatalf("GET /menu: %d %v", r.status, r.body)
	}
	for _, x := range r.body["combos"].([]any) {
		c := x.(map[string]any)
		if so(t, c["menu_combo_id"], "menu_combo_id") != m.combo {
			continue
		}
		if items := c["items"].([]any); len(items) != 1 || so(t, items[0].(map[string]any)["menu_item_id"], "menu_item_id") != m.cuon {
			t.Fatalf("combo phải còn đúng món cuốn: %v", items)
		}
		return
	}
	t.Fatal("combo mất khỏi menu vì một món đã rút khỏi nó")
}
