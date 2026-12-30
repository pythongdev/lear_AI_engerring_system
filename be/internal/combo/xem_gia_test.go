package combo_test

// SMN-15 — ADR-190 điểm 9: combo cần xem lại giá là phép suy từ vết; giữ giá cũ và hoàn tác là sổ chỉ thêm (I-032, I-018).

import (
	"fmt"
	"net/http"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
)

func (k khung) sua(t *testing.T, sql string, args ...any) {
	t.Helper()
	if err := k.coVet(func(tx pgx.Tx) error { _, e := tx.Exec(k.ctx, sql, args...); return e }); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
}

// xemGia trả các lý do của một combo thành chữ, và dấu gửi lại khi giữ giá; rỗng là không nằm trong danh sách.
func (k khung) xemGia(t *testing.T, id int64) (lyDo, dau string) {
	t.Helper()
	r := k.goi(t, "GET", "/menu-combos/price-reviews", k.chu, nil)
	canDat(t, r, http.StatusOK)
	for _, x := range r.body["reviews"].([]any) {
		c := x.(map[string]any)
		if c["menu_combo_id"] != float64(id) {
			continue
		}
		var cac []string
		for _, y := range c["reasons"].([]any) {
			l := y.(map[string]any)
			s := l["kind"].(string)
			if l["from_vnd"] != nil {
				s += fmt.Sprintf(" %v>%v", l["from_vnd"], l["to_vnd"])
			}
			if l["from_quantity"] != nil {
				s += fmt.Sprintf(" %v>%v", l["from_quantity"], l["to_quantity"])
			}
			cac = append(cac, s)
		}
		return strings.Join(cac, ", "), c["review_code"].(string)
	}
	return "", ""
}
func (k khung) canLyDo(t *testing.T, id int64, muon string) string {
	t.Helper()
	co, dau := k.xemGia(t, id)
	if co != muon {
		t.Fatalf("lý do xem lại giá: có %q, muốn %q", co, muon)
	}
	return dau
}
func (k khung) giuGia(t *testing.T, id, nguoi int64, dau string) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/menu-combos/%d/price-keeping", id), nguoi, map[string]any{"review_code": dau})
}
func (k khung) hoanTac(t *testing.T, id, lan int64) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/menu-combos/%d/price-keeping/%d/undoing", id, lan), k.chu, nil)
}

// comboXemGia dựng một combo đang bán: một món một thành phần 8.000đ, lựa chọn Thịt đã có mức; ngoài giờ bán.
func (k khung) comboXemGia(t *testing.T) (id int64, a nhomNhan, tp int64) {
	t.Helper()
	k.datGio(t, k.mo-time.Hour)
	a = k.monCoNhan(t, "test-trứng")
	tp = k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 8000, true) RETURNING id", "test-tp · "+t.Name())
	k.so(t, "INSERT INTO shop.menu_item_component(menu_item_id, menu_component_id, quantity) VALUES ($1, $2, 1) RETURNING id", a.mon, tp)
	r := k.goi(t, "POST", "/menu-combos", k.chu, voiMuc(thanBody("test-combo · "+t.Name(), 26000, phan{a.mon, 2}), muc{a.mon, a.thit, 1000}))
	canDat(t, r, http.StatusCreated)
	return k.batDauBan(t, r), a, tp
}

const suaGiaGoc = "UPDATE shop.menu_component SET base_price_vnd = $2 WHERE id = $1"
const suaPhuThu = "UPDATE shop.menu_option SET surcharge_vnd = $2 WHERE id = $1"

func TestI032_ComboCanXemGiaTheoVet(t *testing.T) {
	k := dung(t)
	id, a, tp := k.comboXemGia(t)
	gia := func(vnd int64) {
		t.Helper()
		canDat(t, k.doiGia(t, id, k.chu, map[string]any{"price_vnd": vnd, "reason": "test"}), http.StatusOK)
	}
	k.canLyDo(t, id, "")
	// A1, A2: giá gốc đổi thì vào, đổi hai lần thì nói từ giá lúc quyết, đổi về như cũ thì tự ra.
	k.sua(t, suaGiaGoc, tp, 9000)
	k.sua(t, suaGiaGoc, tp, 9500)
	k.canLyDo(t, id, "component_price 8000>9500")
	k.sua(t, suaGiaGoc, tp, 8000)
	k.canLyDo(t, id, "")
	// Đổi tên thành phần không phải đổi giá.
	k.sua(t, "UPDATE shop.menu_component SET name = name || ' mới' WHERE id = $1", tp)
	k.canLyDo(t, id, "")
	// A1, A3: lý do giá gốc và phụ thu hết riêng từng thứ. Lựa chọn combo chưa đặt mức thì không nhắc.
	k.sua(t, suaPhuThu, a.nhieu, 7000)
	k.canLyDo(t, id, "")
	k.sua(t, suaGiaGoc, tp, 9000)
	k.sua(t, suaPhuThu, a.thit, 1500)
	k.canLyDo(t, id, "component_price 8000>9000, option_surcharge 0>1500")
	gia(27000)
	k.canLyDo(t, id, "option_surcharge 0>1500")
	canDat(t, k.datMuc(t, id, k.chu, thanMuc("test", muc{a.mon, a.thit, 1500})), http.StatusOK)
	k.canLyDo(t, id, "")
	// A7: số phần và thành phần thêm vào món lẻ.
	k.sua(t, "UPDATE shop.menu_item_component SET quantity = 3 WHERE menu_item_id = $1", a.mon)
	them := k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 500, false) RETURNING id", "test-thêm · "+t.Name())
	k.sua(t, suaGiaGoc, them, 700) // đổi giá trước lúc gắn: combo chưa từng có nó ở giá cũ, chỉ kể phần thêm
	k.so(t, "INSERT INTO shop.menu_item_component(menu_item_id, menu_component_id, quantity) VALUES ($1, $2, 2) RETURNING id", a.mon, them)
	k.canLyDo(t, id, "component_quantity 1>3, component_quantity 0>2")
	gia(28000)
	k.canLyDo(t, id, "")
	// A1, A3, A5: ẩn thì không nhắc; hiện lại thì nhắc, kèm giá gốc đã đổi trong lúc ẩn; đặt lại giá thì hết cả hai.
	canDat(t, k.datAn(t, id, "hiding"), http.StatusOK)
	k.sua(t, suaGiaGoc, tp, 10000)
	k.canLyDo(t, id, "")
	canDat(t, k.datAn(t, id, "unhiding"), http.StatusOK)
	k.canLyDo(t, id, "unhidden, component_price 9000>10000")
	gia(29000)
	k.canLyDo(t, id, "")
}

func TestI032_GiuGiaCuVaHoanTac(t *testing.T) {
	k := dung(t)
	id, a, tp := k.comboXemGia(t)
	k.datGio(t, k.mo+time.Hour) // giữ giá cũ làm được giữa giờ bán
	k.sua(t, suaGiaGoc, tp, 9000)
	k.sua(t, suaPhuThu, a.thit, 1500)
	cu := k.canLyDo(t, id, "component_price 8000>9000, option_surcharge 0>1500")
	k.sua(t, suaGiaGoc, tp, 9500)
	// Danh sách đã khác thứ người bấm nhìn thấy.
	tuChoi(t, k.giuGia(t, id, k.chu, cu), http.StatusConflict, "menu_combo_price_review_stale", "")
	dau := k.canLyDo(t, id, "component_price 8000>9500, option_surcharge 0>1500")
	gia := k.so(t, "SELECT price_vnd FROM shop.menu_combo WHERE id = $1", id)

	// Hai người cùng bấm: một lần được ghi, lần kia bị từ chối.
	ra := make([]traVe, 2)
	var cho sync.WaitGroup
	for i := range ra {
		cho.Go(func() { ra[i] = k.giuGia(t, id, k.chu, dau) })
	}
	cho.Wait()
	if ra[0].status > ra[1].status {
		ra[0], ra[1] = ra[1], ra[0]
	}
	canDat(t, ra[0], http.StatusCreated)
	tuChoi(t, ra[1], http.StatusConflict, "menu_combo_price_review_stale", "")
	k.canLyDo(t, id, "")
	lan := ra[0].so(t, "menu_combo_price_decision_id")
	if n := k.so(t, "SELECT count(*) FROM shop.menu_combo_price_decision WHERE menu_combo_id = $1 AND person_id = $2", id, k.chu); n != 1 {
		t.Fatalf("sổ phải có đúng một dòng của người bấm, có %d", n)
	}

	// Hoàn tác đưa về đúng danh sách trước đó; hoàn tác lần nữa bị từ chối; giá combo chưa hề đổi.
	canDat(t, k.hoanTac(t, id, lan), http.StatusCreated)
	if sau := k.canLyDo(t, id, "component_price 8000>9500, option_surcharge 0>1500"); sau != dau {
		t.Fatalf("hoàn tác xong mà danh sách khác trước: %s, %s", dau, sau)
	}
	tuChoi(t, k.hoanTac(t, id, lan), http.StatusConflict, "menu_combo_price_decision_superseded", "")
	if g := k.so(t, "SELECT price_vnd FROM shop.menu_combo WHERE id = $1", id); g != gia {
		t.Fatalf("máy đổi giá combo từ %d thành %d", gia, g)
	}

	// Giữ giá hai lần cách nhau: lần cũ không hoàn tác được nữa; hoàn tác lần sau thì so lại với lần trước.
	mot := k.giuGia(t, id, k.chu, dau)
	canDat(t, mot, http.StatusCreated)
	k.sua(t, suaGiaGoc, tp, 10000)
	hai := k.giuGia(t, id, k.chu, k.canLyDo(t, id, "component_price 9500>10000"))
	canDat(t, hai, http.StatusCreated)
	tuChoi(t, k.hoanTac(t, id, mot.so(t, "menu_combo_price_decision_id")), http.StatusConflict, "menu_combo_price_decision_superseded", "")
	canDat(t, k.hoanTac(t, id, hai.so(t, "menu_combo_price_decision_id")), http.StatusCreated)
	k.canLyDo(t, id, "component_price 9500>10000")

	tuChoi(t, k.hoanTac(t, id, 999999999), http.StatusNotFound, "menu_combo_price_decision_not_found", "")
	tuChoi(t, k.giuGia(t, 999999999, k.chu, "x"), http.StatusNotFound, "menu_combo_not_found", "")
	tuChoi(t, k.giuGia(t, id, k.chu, ""), http.StatusBadRequest, "invalid_request", "review_code")
	thuong := k.so(t, "SELECT min(id) FROM shop.person WHERE NOT is_owner")
	tuChoi(t, k.giuGia(t, id, thuong, "x"), http.StatusForbidden, "owner_only", "")
	tuChoi(t, k.goi(t, "GET", "/menu-combos/price-reviews", thuong, nil), http.StatusForbidden, "owner_only", "")
	tuChoi(t, k.goi(t, "GET", "/menu-combos/price-reviews", 0, nil), http.StatusUnauthorized, "unauthenticated", "")
	canDat(t, k.datAn(t, id, "hiding"), http.StatusOK)
	tuChoi(t, k.giuGia(t, id, k.chu, "x"), http.StatusConflict, "menu_combo_hidden", "")
}

// A5: combo có từ trước khi cửa này chạy không nhắc những lần đổi giá trước mốc ấy; combo chưa bán lần nào không có mặt.
func TestI032_XemGiaKhongNhacChuyenCu(t *testing.T) {
	k := dung(t)
	id, a, tp := k.comboXemGia(t)
	k.sua(t, suaGiaGoc, tp, 9000)
	k.sua(t, "UPDATE shop.menu_combo SET price_review_started_at = clock_timestamp() WHERE id = $1", id)
	k.canLyDo(t, id, "")
	k.sua(t, suaGiaGoc, tp, 9500)
	k.canLyDo(t, id, "component_price 9000>9500")
	r := k.goi(t, "POST", "/menu-combos", k.chu, thanBody("test-soạn · "+t.Name(), 20000, phan{a.mon, 1}))
	canDat(t, r, http.StatusCreated)
	k.sua(t, suaGiaGoc, tp, 9900)
	k.canLyDo(t, r.so(t, "menu_combo_id"), "")
	// Soát rồi mới bấm bắt đầu bán là đã quyết giá: chỉ nhắc chuyện đổi sau lúc ấy.
	moi := k.batDauBan(t, r)
	k.canLyDo(t, moi, "")
	k.sua(t, suaGiaGoc, tp, 9000)
	k.canLyDo(t, moi, "component_price 9900>9000")
}

// Giá gốc, phụ thu, số phần hay thành phần mới đang ghi dở thì *Giữ giá cũ* phải đợi rồi từ chối, không thì lần đổi ấy mất lời nhắc.
func TestI032_GiuGiaDoiLanDoiDangGhi(t *testing.T) {
	cac := map[string]func(k khung, tx pgx.Tx, a nhomNhan, tp, moi int64) error{
		"giá gốc": func(k khung, tx pgx.Tx, _ nhomNhan, tp, _ int64) error {
			_, e := tx.Exec(k.ctx, suaGiaGoc, tp, 9900)
			return e
		},
		"phụ thu": func(k khung, tx pgx.Tx, a nhomNhan, _, _ int64) error {
			_, e := tx.Exec(k.ctx, suaPhuThu, a.thit, 1500)
			return e
		},
		"số phần": func(k khung, tx pgx.Tx, a nhomNhan, _, _ int64) error {
			_, e := tx.Exec(k.ctx, "UPDATE shop.menu_item_component SET quantity = 4 WHERE menu_item_id = $1", a.mon)
			return e
		},
		"thành phần mới": func(k khung, tx pgx.Tx, a nhomNhan, _, moi int64) error {
			if _, e := tx.Exec(k.ctx, "SELECT 1 FROM shop.menu_item WHERE id = $1 FOR UPDATE", a.mon); e != nil {
				return e
			}
			_, e := tx.Exec(k.ctx, "INSERT INTO shop.menu_item_component(menu_item_id, menu_component_id, quantity) VALUES ($1, $2, 2)", a.mon, moi)
			return e
		},
	}
	for ten, ghi := range cac {
		t.Run(ten, func(t *testing.T) {
			k := dung(t)
			id, a, tp := k.comboXemGia(t)
			moi := k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 500, false) RETURNING id", "test-thêm · "+t.Name())
			k.sua(t, suaGiaGoc, tp, 9000)
			_, dau := k.xemGia(t, id)
			var w sync.WaitGroup
			var r traVe
			if err := k.coVet(func(tx pgx.Tx) error {
				if e := ghi(k, tx, a, tp, moi); e != nil {
					return e
				}
				w.Go(func() { r = k.giuGia(t, id, k.chu, dau) })
				time.Sleep(300 * time.Millisecond)
				return nil
			}); err != nil {
				t.Fatal(err)
			}
			w.Wait()
			tuChoi(t, r, http.StatusConflict, "menu_combo_price_review_stale", "")
		})
	}
}

// Chỉ nhắc chuyện đổi của thứ combo đang có: món đã rút, lựa chọn đã ẩn, món mới xếp vào mà chưa đổi gì từ lúc vào thì im.
func TestI032_XemGiaChiThuDangCo(t *testing.T) {
	k := dung(t)
	id, a, _ := k.comboXemGia(t)
	m := k.mon(t, "test-món Tết · "+t.Name())
	tet := k.so(t, "INSERT INTO shop.menu_component(name, base_price_vnd, takes_filling) VALUES ($1, 5000, false) RETURNING id", "test-tết · "+t.Name())
	k.so(t, "INSERT INTO shop.menu_item_component(menu_item_id, menu_component_id, quantity) VALUES ($1, $2, 1) RETURNING id", m, tet)
	k.sua(t, suaGiaGoc, tet, 6000)
	capNhat := func(cac ...phan) {
		t.Helper()
		b := thanBody("test-combo · "+t.Name(), 26000, cac...)
		b["reason"] = "test"
		canDat(t, k.goi(t, "PUT", fmt.Sprintf("/menu-combos/%d", id), k.chu, b), http.StatusOK)
	}
	capNhat(phan{a.mon, 2}, phan{m, 1})
	k.canLyDo(t, id, "")
	k.sua(t, suaGiaGoc, tet, 7000)
	k.canLyDo(t, id, "component_price 6000>7000")
	capNhat(phan{a.mon, 2})
	k.canLyDo(t, id, "")
	// Lần đầu đặt mức cho Nhiều nhân là một lần quyết phụ thu, nên lần đổi trước đó hết nhắc.
	k.sua(t, suaPhuThu, a.thit, 1500)
	k.canLyDo(t, id, "option_surcharge 0>1500")
	canDat(t, k.datMuc(t, id, k.chu, thanMuc("test", muc{a.mon, a.nhieu, 2000})), http.StatusOK)
	k.canLyDo(t, id, "")
	k.sua(t, suaPhuThu, a.nhieu, 9000)
	k.canLyDo(t, id, "option_surcharge 0>9000")
	k.sua(t, "UPDATE shop.menu_option SET hidden_at = now(), hidden_by_person_id = $2 WHERE id = $1", a.nhieu, k.chu)
	k.canLyDo(t, id, "")
}
