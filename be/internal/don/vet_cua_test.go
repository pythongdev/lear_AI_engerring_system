package don_test

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"sort"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/baihoc"
	"banhcuon/be/internal/baonghi"
	"banhcuon/be/internal/chamcong"
	"banhcuon/be/internal/combo"
	"banhcuon/be/internal/danhmuc"
	"banhcuon/be/internal/daotao"
	"banhcuon/be/internal/dinhky"
	"banhcuon/be/internal/don"
	"banhcuon/be/internal/ghinhanh"
	"banhcuon/be/internal/giaoviec"
	"banhcuon/be/internal/khach"
	"banhcuon/be/internal/khoanchi"
	"banhcuon/be/internal/menu"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nguoi"
	"banhcuon/be/internal/nguyenlieu"
	"banhcuon/be/internal/nhacnhanh"
	"banhcuon/be/internal/nhandon"
	"banhcuon/be/internal/nhanvien"
	"banhcuon/be/internal/nhanxet"
	"banhcuon/be/internal/nomoi"
	"banhcuon/be/internal/platform/realtime"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tiencong"
	"banhcuon/be/internal/tingioden"
	"banhcuon/be/internal/troly"
	"banhcuon/be/internal/yeuthich"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type caVet struct {
	cua  string
	dung func(*testing.T, canh) dichVet
}
type dichVet struct {
	bang       string
	id, nguoi  int64
	cot        string
	truoc, sau any
	goi        func()
}

// Cùng một bảng cấp ca cho test HTTP và phép so tập thư mục: không có danh sách thứ hai.
var cacCaVet = []caVet{
	{"combo/doi_gia", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		combo.Routes(r, combo.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		var id int64
		// Cả combo và món kèm cùng giao dịch để thoả trigger hoãn.
		// Món đã ngừng bán không lọt vào GET /menu.
		if err := c.coVet(func(tx pgx.Tx) error {
			var mon int64
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", t.Name()).Scan(&mon); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_combo(name, price_vnd) VALUES ($1, 1000) RETURNING id", t.Name()).Scan(&id); err != nil {
				return err
			}
			_, err := tx.Exec(c.ctx, "INSERT INTO shop.menu_combo_item(menu_combo_id, menu_item_id, quantity) VALUES ($1,$2,1)", id, mon)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		loc, err := time.LoadLocation(testhelper.ShopTZ(t))
		if err != nil {
			t.Fatal(err)
		}
		// Nửa đêm theo múi giờ quán nằm ngoài giờ bán.
		moc := time.Date(2031, 7, 1, 0, 0, 0, 0, loc)
		goc := ngayban.DongHo
		ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
		t.Cleanup(func() { ngayban.DongHo = goc })
		return dichVet{"menu_combo", id, c.chu, "price_vnd", float64(1000), float64(2000), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/menu-combos/%d/price", id), c.chu, map[string]any{"price_vnd": 2000, "reason": "đổi giá combo kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},

	{"combo/dat_muc", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		combo.Routes(r, combo.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		var id, mon, luaChon, muc int64
		// Combo một món mang một nhóm tuỳ chọn, và một mức đã đặt; món đã ngừng bán không lọt vào GET /menu.
		if err := c.coVet(func(tx pgx.Tx) error {
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", t.Name()).Scan(&mon); err != nil {
				return err
			}
			var nhom int64
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id", t.Name()).Scan(&nhom); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_option(option_group_id, name, surcharge_vnd) VALUES ($1, 'nhiều', 0) RETURNING id", nhom).Scan(&luaChon); err != nil {
				return err
			}
			if _, err := tx.Exec(c.ctx, "INSERT INTO shop.menu_item_option_group(menu_item_id, option_group_id) VALUES ($1, $2)", mon, nhom); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_combo(name, price_vnd) VALUES ($1, 1000) RETURNING id", t.Name()).Scan(&id); err != nil {
				return err
			}
			var ci int64
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_combo_item(menu_combo_id, menu_item_id, quantity) VALUES ($1,$2,1) RETURNING id", id, mon).Scan(&ci); err != nil {
				return err
			}
			return tx.QueryRow(c.ctx, "INSERT INTO shop.menu_combo_item_option_surcharge(menu_combo_item_id, menu_option_id, surcharge_vnd) VALUES ($1,$2,1000) RETURNING id", ci, luaChon).Scan(&muc)
		}); err != nil {
			t.Fatal(err)
		}
		loc, err := time.LoadLocation(testhelper.ShopTZ(t))
		if err != nil {
			t.Fatal(err)
		}
		// Nửa đêm theo múi giờ quán nằm ngoài giờ bán.
		moc := time.Date(2031, 7, 1, 0, 0, 0, 0, loc)
		goc := ngayban.DongHo
		ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
		t.Cleanup(func() { ngayban.DongHo = goc })
		return dichVet{"menu_combo_item_option_surcharge", muc, c.chu, "surcharge_vnd", float64(1000), float64(2000), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/menu-combos/%d/surcharges", id), c.chu, map[string]any{"reason": "đổi mức combo kiểm vết",
				"surcharges": []any{map[string]any{"menu_item_id": mon, "menu_option_id": luaChon, "surcharge_vnd": 2000}}})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},

	{"combo/an", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		combo.Routes(r, combo.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		var id int64
		// Cả combo và món kèm cùng giao dịch để thoả trigger hoãn.
		// Món đã ngừng bán không lọt vào GET /menu.
		if err := c.coVet(func(tx pgx.Tx) error {
			var mon int64
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", t.Name()).Scan(&mon); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_combo(name, price_vnd) VALUES ($1, 1000) RETURNING id", t.Name()).Scan(&id); err != nil {
				return err
			}
			_, err := tx.Exec(c.ctx, "INSERT INTO shop.menu_combo_item(menu_combo_id, menu_item_id, quantity) VALUES ($1,$2,1)", id, mon)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		return dichVet{"menu_combo", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/menu-combos/%d/hiding", id), c.chu, map[string]any{"reason": "ẩn combo kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},

	{"danhmuc/doi_ten", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		danhmuc.Routes(r, danhmuc.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv

		cu, moi := "test-cũ · "+t.Name(), "test-mới · "+t.Name()
		id := c.id(t, "INSERT INTO shop.menu_category(name) VALUES ($1) RETURNING id", cu)
		return dichVet{"menu_category", id, c.chu, "name", cu, moi, func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/menu-categories/%d", id), c.chu, map[string]any{"name": moi, "reason": "đổi tên danh mục kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"danhmuc/an", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		danhmuc.Routes(r, danhmuc.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv

		id := c.id(t, "INSERT INTO shop.menu_category(name) VALUES ($1) RETURNING id", "test-ẩn · "+t.Name())
		return dichVet{"menu_category", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/menu-categories/%d/hiding", id), c.chu, map[string]any{"reason": "ẩn danh mục kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"danhmuc/xep_mon", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		danhmuc.Routes(r, danhmuc.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv

		cu := c.id(t, "INSERT INTO shop.menu_category(name) VALUES ($1) RETURNING id", "test-cũ · "+t.Name())
		moi := c.id(t, "INSERT INTO shop.menu_category(name) VALUES ($1) RETURNING id", "test-mới · "+t.Name())
		// Món đã ngừng bán: không có thành phần nên không được lọt vào GET /menu của các test sau.
		mon := c.id(t, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.menu_item_category(menu_item_id,menu_category_id) VALUES ($1,$2) RETURNING id", mon, cu)
		return dichVet{"menu_item_category", id, c.chu, "menu_category_id", float64(cu), float64(moi), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/menu-items/%d/category", mon), c.chu, map[string]any{"menu_category_id": moi, "reason": "chuyển danh mục kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"danhmuc/xep_thu_tu", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		danhmuc.Routes(r, danhmuc.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv

		a := c.id(t, "INSERT INTO shop.menu_category(name) VALUES ($1) RETURNING id", "test-trước · "+t.Name())
		b := c.id(t, "INSERT INTO shop.menu_category(name) VALUES ($1) RETURNING id", "test-sau · "+t.Name())
		choA := c.docSo(t, "SELECT display_order FROM shop.menu_category WHERE id = $1", a)
		choB := c.docSo(t, "SELECT display_order FROM shop.menu_category WHERE id = $1", b)
		return dichVet{"menu_category", a, c.chu, "display_order", float64(choA), float64(choB), func() {
			_, body := c.goi(t, "GET", "/menu-categories", c.chu, nil)
			// Gửi lại cả menu, chỉ đổi chỗ hai danh mục vừa lập (đang đứng cuối).
			cu, gui := body["categories"].([]any), []map[string]any{}
			for _, x := range cu {
				dm, mon := x.(map[string]any), []any{}
				for _, m := range dm["items"].([]any) {
					mon = append(mon, m.(map[string]any)["menu_item_id"])
				}
				gui = append(gui, map[string]any{"menu_category_id": dm["menu_category_id"], "menu_item_ids": mon})
			}
			n := len(gui)
			gui[n-1], gui[n-2] = gui[n-2], gui[n-1]
			status, body := c.goi(t, "PUT", "/menu-order", c.chu, map[string]any{"categories": gui})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"ket/sua_dem", func(t *testing.T, c canh) dichVet {
		const day = "2031-05-20"
		var line int64
		if err := c.coVet(func(tx pgx.Tx) error {
			var opening, counted int64
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.opening_float(sale_date) VALUES ($1::date) RETURNING id", day).Scan(&opening); err != nil {
				return err
			}
			if _, err := tx.Exec(c.ctx, "INSERT INTO shop.opening_float_line(opening_float_id,denomination_vnd,amount_vnd) VALUES ($1,1000,1000)", opening); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.cash_count(sale_date) VALUES ($1::date) RETURNING id", day).Scan(&counted); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.cash_count_line(cash_count_id,denomination_vnd,amount_vnd) VALUES ($1,1000,1000) RETURNING id", counted).Scan(&line); err != nil {
				return err
			}
			_, err := tx.Exec(c.ctx, "INSERT INTO shop.reconciled_day(sale_date) VALUES ($1::date)", day)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		return dichVet{"cash_count_line", line, c.chu, "amount_vnd", float64(1000), float64(2000), func() {
			status, body := c.goi(t, "PUT", "/sale-days/"+day+"/cash-count", c.chu, voi(cacXap([]xap{{1000, 2000}}), map[string]any{"reason": "kiểm vết sửa két"}))
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"ban/da_don", func(t *testing.T, c canh) dichVet {
		ban, phien, don, tong := c.phienDangPhucVu(t, "vết dọn")
		c.xong(t, don)
		canDat(t, c.tinhTien(t, c.quay, phien), 200)
		canDat(t, c.dongPhien(t, c.quay, phien, tong, 0, 0, ""), 201)
		id := c.docSo(t, "SELECT id FROM shop.table_session_member WHERE table_session_id=$1 AND dining_table_id=$2", phien, ban)
		return dichVet{"table_session_member", id, c.quay, "cleaned_at", nil, "mốc", func() { canDat(t, c.donBan(t, c.quay, ban), 200) }}
	}},
	{"menu/doi_gia_thanh_phan", func(t *testing.T, c canh) dichVet {
		id := c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,false) RETURNING id", t.Name())
		return dichVet{"menu_component", id, c.chu, "base_price_vnd", float64(1000), float64(2000), func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-components/%d/base-price", id), map[string]any{"base_price_vnd": 2000, "reason": "đổi giá kiểm vết"})
		}}
	}},
	{"menu/an_lua_chon", func(t *testing.T, c canh) dichVet {
		group := c.id(t, "INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd) VALUES ($1,$2,0) RETURNING id", group, t.Name())
		return dichVet{"menu_option", id, c.chu, "hidden_at", nil, "mốc", func() {
			c.suaMenu(t, c.chu, "POST", fmt.Sprintf("/menu-options/%d/hiding", id), map[string]any{"reason": "ẩn lựa chọn kiểm vết"})
		}}
	}},
	{"menu/doi_phu_thu", func(t *testing.T, c canh) dichVet {
		group := c.id(t, "INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd) VALUES ($1,$2,1000) RETURNING id", group, t.Name())
		return dichVet{"menu_option", id, c.chu, "surcharge_vnd", float64(1000), float64(2000), func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-options/%d/surcharge", id), map[string]any{"surcharge_vnd": 2000, "reason": "đổi phụ thu kiểm vết"})
		}}
	}},
	{"menu/doi_ten_lua_chon", func(t *testing.T, c canh) dichVet {
		group := c.id(t, "INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd) VALUES ($1,'cũ',0) RETURNING id", group)
		return dichVet{"menu_option", id, c.chu, "name", "cũ", "mới", func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-options/%d", id), map[string]any{"name": " mới ", "reason": "đổi tên lựa chọn kiểm vết"})
		}}
	}},
	{"menu/doi_ten", func(t *testing.T, c canh) dichVet {
		cu, moi := "test-cũ · "+t.Name(), "test-mới · "+t.Name()
		// Món đã ngừng bán: không có thành phần nên không được lọt vào GET /menu của các test sau.
		id := c.id(t, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", cu)
		return dichVet{"menu_item", id, c.chu, "name", cu, moi, func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-items/%d", id), map[string]any{"name": moi, "reason": "đổi tên món kiểm vết"})
		}}
	}},
	{"combo/cap_nhat_anh", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		combo.Routes(r, combo.NewService(c.pool).WithFileDir(t.TempDir()))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		var id int64
		// Cả combo và món kèm cùng giao dịch để thoả trigger hoãn.
		// Món đã ngừng bán không lọt vào GET /menu.
		if err := c.coVet(func(tx pgx.Tx) error {
			var mon int64
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", t.Name()).Scan(&mon); err != nil {
				return err
			}
			if err := tx.QueryRow(c.ctx, "INSERT INTO shop.menu_combo(name, price_vnd) VALUES ($1, 1000) RETURNING id", t.Name()).Scan(&id); err != nil {
				return err
			}
			_, err := tx.Exec(c.ctx, "INSERT INTO shop.menu_combo_item(menu_combo_id, menu_item_id, quantity) VALUES ($1,$2,1)", id, mon)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		return dichVet{"menu_combo", id, c.chu, "image_code", nil, "mốc", func() {
			var body bytes.Buffer
			form := multipart.NewWriter(&body)
			_ = form.WriteField("reason", "đổi ảnh kiểm vết")
			f, err := form.CreateFormFile("file", "anh.png")
			if err != nil {
				t.Fatal(err)
			}
			if _, err = f.Write([]byte("\x89PNG\r\n\x1a\nanh")); err != nil {
				t.Fatal(err)
			}
			if err = form.Close(); err != nil {
				t.Fatal(err)
			}
			req, err := http.NewRequestWithContext(c.ctx, "PUT", fmt.Sprintf("%s/menu-combos/%d/image", srv.URL, id), &body)
			if err != nil {
				t.Fatal(err)
			}
			req.Header.Set("Content-Type", form.FormDataContentType())
			req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, c.chu)})
			res, err := http.DefaultClient.Do(req)
			if err != nil {
				t.Fatal(err)
			}
			defer res.Body.Close()
			if res.StatusCode != 200 {
				raw, _ := io.ReadAll(res.Body)
				t.Fatalf("cập nhật ảnh: %d %s", res.StatusCode, raw)
			}
		}}
	}},
	{"menu/cap_nhat_anh", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		menu.Routes(r, menu.NewService(c.pool).WithFileDir(t.TempDir()))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		id := c.id(t, "INSERT INTO shop.menu_item(name, discontinued_at) VALUES ($1, now()) RETURNING id", t.Name())
		return dichVet{"menu_item", id, c.chu, "image_code", nil, "mốc", func() {
			var body bytes.Buffer
			form := multipart.NewWriter(&body)
			_ = form.WriteField("reason", "đổi ảnh kiểm vết")
			f, err := form.CreateFormFile("file", "anh.png")
			if err != nil {
				t.Fatal(err)
			}
			if _, err = f.Write([]byte("\x89PNG\r\n\x1a\nanh")); err != nil {
				t.Fatal(err)
			}
			if err = form.Close(); err != nil {
				t.Fatal(err)
			}
			req, err := http.NewRequestWithContext(c.ctx, "PUT", fmt.Sprintf("%s/menu-items/%d/image", srv.URL, id), &body)
			if err != nil {
				t.Fatal(err)
			}
			req.Header.Set("Content-Type", form.FormDataContentType())
			req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, c.chu)})
			res, err := http.DefaultClient.Do(req)
			if err != nil {
				t.Fatal(err)
			}
			defer res.Body.Close()
			if res.StatusCode != 200 {
				raw, _ := io.ReadAll(res.Body)
				t.Fatalf("cập nhật ảnh: %d %s", res.StatusCode, raw)
			}
		}}
	}},
	// T-243 (ADR-126 Sửa đổi 2026-11-04): ô discontinued_at nay thuộc cửa nội bộ menu/moc_ngung_ban; ca đi qua cửa ngừng bán công
	// khai như ca vongdoi/chuyen_viec đi qua cửa bấm mẻ. Vết của đường bán lại: TestI018_BanLaiGiuLichSu (gói menu).
	{"menu/moc_ngung_ban", func(t *testing.T, c canh) dichVet {
		id := c.id(t, "INSERT INTO shop.menu_item(name) VALUES ($1) RETURNING id", t.Name())
		return dichVet{"menu_item", id, c.chu, "discontinued_at", nil, "mốc", func() {
			c.suaMenu(t, c.chu, "POST", fmt.Sprintf("/menu-items/%d/discontinuation", id), map[string]any{"reason": "ngừng bán kiểm vết"})
		}}
	}},
	{"menu/sua_thanh_phan", func(t *testing.T, c canh) dichVet {
		mon := c.id(t, "INSERT INTO shop.menu_item(name) VALUES ($1) RETURNING id", t.Name())
		tp := c.id(t, "INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,false) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.menu_item_component(menu_item_id,menu_component_id,quantity) VALUES ($1,$2,1) RETURNING id", mon, tp)
		return dichVet{"menu_item_component", id, c.chu, "quantity", float64(1), float64(2), func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-items/%d/components/%d", mon, tp), map[string]any{"quantity": 2, "reason": "sửa thành phần kiểm vết"})
		}}
	}},
	{"menu/go_thanh_phan", func(t *testing.T, c canh) dichVet {
		mon := c.monThuSuat(t, 1000, true, true)["menu_item_id"]
		tp := c.docSo(t, "SELECT max(menu_component_id) FROM shop.menu_item_component WHERE menu_item_id=$1", mon)
		id := c.docSo(t, "SELECT id FROM shop.menu_item_component WHERE menu_item_id=$1 AND menu_component_id=$2", mon, tp)
		return dichVet{"menu_item_component", id, c.chu, "retired_at", nil, "mốc", func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-items/%d/components", mon), map[string]any{
				"components": []any{map[string]any{"menu_component_id": tp, "quantity": 0}}, "reason": "gỡ thành phần kiểm vết"})
		}}
	}},
	{"menu/go_nhom", func(t *testing.T, c canh) dichVet {
		mon := c.monThuSuat(t, 1000, true)["menu_item_id"]
		nhom := c.id(t, "INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.menu_item_option_group(menu_item_id,option_group_id) VALUES ($1,$2) RETURNING id", mon, nhom)
		return dichVet{"menu_item_option_group", id, c.chu, "retired_at", nil, "mốc", func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-items/%d/option-groups", mon), map[string]any{"detach": []int64{nhom}, "reason": "gỡ nhóm kiểm vết"})
		}}
	}},
	{"menu/go_tram", func(t *testing.T, c canh) dichVet {
		mon := c.monThuSuat(t, 1000, true)["menu_item_id"]
		tp := c.docSo(t, "SELECT menu_component_id FROM shop.menu_item_component WHERE menu_item_id=$1", mon)
		id := c.id(t, "INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,'gap_banh') RETURNING id", tp)
		return dichVet{"menu_component_station", id, c.chu, "retired_at", nil, "mốc", func() {
			c.suaMenu(t, c.chu, "PUT", fmt.Sprintf("/menu-components/%d/stations", tp), map[string]any{"detach": []string{"gap_banh"}, "reason": "gỡ trạm kiểm vết"})
		}}
	}},
	{"nguoi/khep_quay", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		nguoi.Routes(r, nguoi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.docSo(t, "SELECT id FROM shop.counter_duty WHERE person_id=$1 AND ended_at IS NULL", c.quay)
		return dichVet{"counter_duty", id, c.quay, "ended_at", nil, "mốc", func() { canDat(t, c.post(t, "/counter-duty/end", c.quay, map[string]any{}), 200) }}
	}},
	{"daotao/sua_huong_dan", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		daotao.Routes(r, daotao.NewService(c.pool, t.TempDir()))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		task := c.id(t, "INSERT INTO shop.assigned_task(content,assignee_person_id) VALUES ('test-việc',$1) RETURNING id", c.chu)
		id := c.id(t, "INSERT INTO shop.assigned_task_guide(assigned_task_id,guide_kind_code,body) VALUES ($1,'text','test-cũ') RETURNING id", task)
		return dichVet{"assigned_task_guide", id, c.chu, "body", "test-cũ", "test-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/assigned-task-guides/%d", id), c.chu, map[string]any{"body": "test-mới", "reason": "sửa hướng dẫn kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"daotao/an_huong_dan", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		daotao.Routes(r, daotao.NewService(c.pool, t.TempDir()))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		task := c.id(t, "INSERT INTO shop.assigned_task(content,assignee_person_id) VALUES ('test-việc',$1) RETURNING id", c.chu)
		id := c.id(t, "INSERT INTO shop.assigned_task_guide(assigned_task_id,guide_kind_code,body) VALUES ($1,'text','test-cũ') RETURNING id", task)
		return dichVet{"assigned_task_guide", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/assigned-task-guides/%d/hiding", id), c.chu, map[string]any{"reason": "ẩn hướng dẫn kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"daotao/sua_ghi_nhan", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		daotao.Routes(r, daotao.NewService(c.pool, t.TempDir()))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.training_record(trainee_person_id,rating_code) VALUES ($1,'not_yet') RETURNING id", c.chu)
		return dichVet{"training_record", id, c.chu, "rating_code", "not_yet", "pass", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/training-records/%d", id), c.chu, map[string]any{"rating": "pass", "reason": "sửa ghi nhận kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"daotao/an_ghi_nhan", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		daotao.Routes(r, daotao.NewService(c.pool, t.TempDir()))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.training_record(trainee_person_id,rating_code) VALUES ($1,'not_yet') RETURNING id", c.chu)
		return dichVet{"training_record", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/training-records/%d/hiding", id), c.chu, map[string]any{"reason": "ẩn ghi nhận kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Hai cửa sửa của kho bài học (DTN-01, ADR-189 điểm 7).
	{"daotao/sua_bai", func(t *testing.T, c canh) dichVet {
		id := duongBaiHoc(t, &c)
		return dichVet{"training_lesson", id, c.chu, "name", t.Name(), t.Name() + "-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/training-lessons/%d", id), c.chu, map[string]any{"section": "chung", "name": t.Name() + "-mới", "steps": "a", "pass_criteria": "b", "version": 1})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"daotao/an_bai", func(t *testing.T, c canh) dichVet {
		id := duongBaiHoc(t, &c)
		return dichVet{"training_lesson", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/hiding", id), c.chu, map[string]any{"reason": "ẩn bài kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Bỏ một phần học đã chọn thêm (DTN-02, ADR-189 điểm 6).
	{"daotao/chon_phan", func(t *testing.T, c canh) dichVet {
		duongBaiHoc(t, &c)
		nguoi := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.training_section_choice(worker_person_id,section_code) VALUES ($1,'canh') RETURNING id", nguoi)
		return dichVet{"training_section_choice", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/people/%d/training-sections/canh", nguoi), c.chu, map[string]any{"added": false})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"giaoviec/sua", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		giaoviec.Routes(r, giaoviec.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.assigned_task(content,assignee_person_id) VALUES ('test-cũ',$1) RETURNING id", c.chu)
		return dichVet{"assigned_task", id, c.chu, "content", "test-cũ", "test-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/assigned-tasks/%d", id), c.chu, map[string]any{"content": "test-mới", "assignee_person_id": c.chu, "reason": "sửa việc kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"giaoviec/an", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		giaoviec.Routes(r, giaoviec.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.assigned_task(content,assignee_person_id) VALUES ('test-cũ',$1) RETURNING id", c.chu)
		return dichVet{"assigned_task", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/assigned-tasks/%d/hiding", id), c.chu, map[string]any{"reason": "ẩn việc kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Hai cửa ghi dấu báo nghỉ (CHAT-31, Claude thêm khi duyệt: TestI018_TapCuaSuaKhopTapCa đòi). Lý do vết do backend
	// đặt, không nhận từ thân; ngày nghỉ xa hôm nay để chủ quán huỷ hay ghi đã biết đều được.
	{"baonghi/huy", func(t *testing.T, c canh) dichVet {
		c.srv = baonghiSrv(t, c)
		id := c.id(t, "INSERT INTO shop.leave_notice(person_id,leave_date,submission_code) VALUES ($1,(now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 30,$2) RETURNING id", c.chu, t.Name())
		return dichVet{"leave_notice", id, c.chu, "cancelled_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/leave-notices/%d/cancel", id), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"baonghi/da_biet", func(t *testing.T, c canh) dichVet {
		c.srv = baonghiSrv(t, c)
		id := c.id(t, "INSERT INTO shop.leave_notice(person_id,leave_date,submission_code) VALUES ($1,(now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 30,$2) RETURNING id", c.chu, t.Name())
		return dichVet{"leave_notice", id, c.chu, "acknowledged_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/leave-notices/%d/acknowledge", id), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Hai cửa tin giờ đến (QLN-02, ADR-160; TestI018_TapCuaSuaKhopTapCa đòi). Gửi giờ khác cho cùng người cùng ngày làm
	// ghi mốc thay lên tin cũ; xác nhận do chính người nhận. Ngày làm xa để không vướng tin của ca khác.
	{"tingioden/gui", func(t *testing.T, c canh) dichVet {
		c.srv = tingiodenSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.arrival_notice(worker_person_id,work_date,arrive_at,submission_code,sent_by_person_id) VALUES ($1,'2190-01-02','2190-01-02 05:30+07',$2,$3) RETURNING id", worker, t.Name(), c.chu)
		return dichVet{"arrival_notice", id, c.chu, "replaced_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", "/arrival-notices", c.chu, map[string]any{"submission_code": "7f0e5c3a-1b2d-4e5f-8a9b-0c1d2e3f4a5b",
				"worker_person_id": worker, "work_date": "2190-01-02", "arrive_at": "2190-01-02T06:00:00+07:00"})
			canDat(t, traLoi{status: status, body: body}, 201)
		}}
	}},
	{"tingioden/xac_nhan", func(t *testing.T, c canh) dichVet {
		c.srv = tingiodenSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.arrival_notice(worker_person_id,work_date,arrive_at,submission_code,sent_by_person_id) VALUES ($1,'2190-01-03','2190-01-03 05:30+07',$2,$3) RETURNING id", worker, t.Name(), c.chu)
		return dichVet{"arrival_notice", id, worker, "confirmed_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/arrival-notices/%d/confirmation", id), worker, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Hai cửa sửa câu nhắc nhanh (QLN-04, ADR-163; TestI018_TapCuaSuaKhopTapCa đòi). Lý do vết là mã cửa, backend đặt.
	{"nhacnhanh/sua", func(t *testing.T, c canh) dichVet {
		c.srv = nhacnhanhSrv(t, c)
		id := c.id(t, "INSERT INTO shop.quick_reminder(body,created_by_person_id) VALUES ('test-cũ',$1) RETURNING id", c.chu)
		return dichVet{"quick_reminder", id, c.chu, "body", "test-cũ", "test-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/quick-reminders/%d", id), c.chu, map[string]any{"body": "test-mới"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nhacnhanh/an", func(t *testing.T, c canh) dichVet {
		c.srv = nhacnhanhSrv(t, c)
		id := c.id(t, "INSERT INTO shop.quick_reminder(body,created_by_person_id) VALUES ('test-cũ',$1) RETURNING id", c.chu)
		return dichVet{"quick_reminder", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/quick-reminders/%d/hiding", id), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Hai cửa sửa ghi nhanh (QLN-05, ADR-164; TestI018_TapCuaSuaKhopTapCa đòi). Lý do vết là mã cửa, backend đặt.
	{"ghinhanh/danh_dau", func(t *testing.T, c canh) dichVet {
		c.srv = ghinhanhSrv(t, c)
		id := c.id(t, "INSERT INTO shop.quick_note(body,created_by_person_id) VALUES ('test-ghi',$1) RETURNING id", c.chu)
		return dichVet{"quick_note", id, c.chu, "done_at", nil, "mốc", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/quick-notes/%d/done", id), c.chu, map[string]any{"done": true})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"ghinhanh/an", func(t *testing.T, c canh) dichVet {
		c.srv = ghinhanhSrv(t, c)
		id := c.id(t, "INSERT INTO shop.quick_note(body,created_by_person_id) VALUES ('test-ghi',$1) RETURNING id", c.chu)
		return dichVet{"quick_note", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/quick-notes/%d/hiding", id), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Ba cửa sửa của việc định kỳ (TKY-20, ADR-187 điểm 6).
	{"dinhky/sua", func(t *testing.T, c canh) dichVet {
		id := duongDinhKy(t, &c)
		return dichVet{"recurring_task", id, c.chu, "interval_days", float64(7), float64(9), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/recurring-tasks/%d", id), c.chu, map[string]any{"name": "test-việc", "interval_days": 9})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"dinhky/an", func(t *testing.T, c canh) dichVet {
		id := duongDinhKy(t, &c)
		return dichVet{"recurring_task", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/recurring-tasks/%d/hiding", id), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"dinhky/bo_da_lam", func(t *testing.T, c canh) dichVet {
		id := duongDinhKy(t, &c)
		lan := c.id(t, "INSERT INTO shop.recurring_task_completion(recurring_task_id,done_date,created_by_person_id) VALUES ($1,'2026-12-01',$2) RETURNING id", id, c.chu)
		return dichVet{"recurring_task_completion", lan, c.chu, "voided_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/recurring-tasks/%d/completions/%d/voiding", id, lan), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Bốn cửa sửa của mua nợ mối, cửa ẩn thử cả hai chiều (TKY-19, ADR-187 điểm 5).
	{"khoanchi/sua_mua_hang", func(t *testing.T, c canh) dichVet {
		duongNoMoi(t, &c)
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.expense(expense_category_id,amount_vnd,paid_date) VALUES ($1,1000,'2026-01-05') RETURNING id", loai)
		return dichVet{"expense", id, c.chu, "document_no", nil, "HD 1", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expenses/%d/supplier", id), c.chu, map[string]any{"document_no": "HD 1", "on_credit": false, "reason": "test"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nomoi/sua_moi", func(t *testing.T, c canh) dichVet {
		id := duongNoMoi(t, &c)
		return dichVet{"supplier", id, c.chu, "name", t.Name(), t.Name() + "-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/suppliers/%d", id), c.chu, map[string]any{"name": t.Name() + "-mới", "reason": "test"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nomoi/an_moi", func(t *testing.T, c canh) dichVet {
		id := duongNoMoi(t, &c)
		return dichVet{"supplier", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/suppliers/%d/hiding", id), c.chu, map[string]any{"reason": "test"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nomoi/an_moi (mở lại)", func(t *testing.T, c canh) dichVet {
		duongNoMoi(t, &c)
		id := c.id(t, "INSERT INTO shop.supplier(name,hidden_at,hidden_by_person_id) VALUES ($1,now(),$2) RETURNING id", t.Name()+"-ẩn", c.chu)
		return dichVet{"supplier", id, c.chu, "hidden_by_person_id", float64(c.chu), nil, func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/suppliers/%d/reopening", id), c.chu, map[string]any{"reason": "test"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nomoi/xoa_tra_no", func(t *testing.T, c canh) dichVet {
		moi := duongNoMoi(t, &c)
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		c.id(t, "INSERT INTO shop.expense(expense_category_id,amount_vnd,paid_date,supplier_id,on_credit) VALUES ($1,1000,'2026-01-05',$2,true) RETURNING id", loai, moi)
		id := c.id(t, "INSERT INTO shop.supplier_payment(supplier_id,amount_vnd,paid_date,paid_from_till,submission_code) VALUES ($1,1000,'2026-01-06',false,'33333333-3333-4333-8333-333333333333') RETURNING id", moi)
		return dichVet{"supplier_payment", id, c.chu, "deleted_at", nil, "mốc", func() {
			status, body := c.goi(t, "DELETE", fmt.Sprintf("/supplier-payments/%d", id), c.chu, map[string]any{"reason": "test"})
			canDat(t, traLoi{status: status, body: body}, 204)
		}}
	}},
	// Cửa ẩn của sổ bài học (TKY-13, ADR-186 điểm 9).
	{"baihoc/an", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		baihoc.Routes(r, baihoc.NewService(c.pool))
		c.srv = httptest.NewServer(r)
		t.Cleanup(c.srv.Close)
		id := c.id(t, "INSERT INTO shop.improvement_trial(body,metric_code,submission_code,created_by_person_id) VALUES ('test-thử','revenue','22222222-2222-4222-8222-222222222222',$1) RETURNING id", c.chu)
		return dichVet{"improvement_trial", id, c.chu, "hidden_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/improvement-trials/%d/hiding", id), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Ba cửa sửa của nhận xét phiên bàn (T-521, ADR-173; TestI018_TapCuaSuaKhopTapCa đòi). Lý do vết là mã cửa; chấm lại của
	// khách qua cửa công khai không có người (bước 71 miễn người cho table_session_rating).
	{"nhanxet/cham_sao", func(t *testing.T, c canh) dichVet {
		c.srv = nhanxetSrv(t, c)
		phien := c.id(t, "INSERT INTO shop.table_session(status) VALUES ('open') RETURNING id")
		const may = "dddddddd-dddd-4ddd-8ddd-dddddddddddd"
		id := c.id(t, "INSERT INTO shop.table_session_rating(table_session_id,device_key,stars) VALUES ($1,$2,4) RETURNING id", phien, may)
		var ref string
		if err := c.owner.QueryRow(c.ctx, "SELECT rating_ref FROM shop.table_session WHERE id=$1", phien).Scan(&ref); err != nil {
			t.Fatal(err)
		}
		return dichVet{"table_session_rating", id, 0, "replaced_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", "/table-session-ratings", 0, map[string]any{"rating_ref": ref, "device_key": may, "stars": 2})
			canDat(t, traLoi{status: status, body: body}, 201)
		}}
	}},
	{"nhanxet/an_sao", func(t *testing.T, c canh) dichVet {
		c.srv = nhanxetSrv(t, c)
		phien := c.id(t, "INSERT INTO shop.table_session(status) VALUES ('open') RETURNING id")
		id := c.id(t, "INSERT INTO shop.table_session_rating(table_session_id,device_key,stars) VALUES ($1,'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',3) RETURNING id", phien)
		return dichVet{"table_session_rating", id, c.chu, "hidden_reason", nil, "test-chấm nhầm", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/table-session-ratings/%d/hiding", id), c.chu, map[string]any{"reason": "test-chấm nhầm"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nhanxet/an_ghi_chu", func(t *testing.T, c canh) dichVet {
		c.srv = nhanxetSrv(t, c)
		phien := c.id(t, "INSERT INTO shop.table_session(status) VALUES ('open') RETURNING id")
		id := c.id(t, "INSERT INTO shop.table_session_note(table_session_id,person_id,body) VALUES ($1,$2,'test-ghi') RETURNING id", phien, c.chu)
		return dichVet{"table_session_note", id, c.chu, "hidden_reason", nil, "test-ghi nhầm", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/table-session-notes/%d/hiding", id), c.chu, map[string]any{"reason": "test-ghi nhầm"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Ba cửa sửa của sổ tiền công (QLN-06, ADR-166; TestI018_TapCuaSuaKhopTapCa đòi). Đặt nhịp: lý do là mã cửa; sửa số
	// và bỏ dòng: lý do chủ quán gõ.
	{"tiencong/dat_nhip_tra", func(t *testing.T, c canh) dichVet {
		c.srv = tiencongSrv(t, c)
		nguoi := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		return dichVet{"person", nguoi, c.chu, "pay_rhythm_code", nil, "theo_ngay", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/pay-rhythms/%d", nguoi), c.chu, map[string]any{"pay_rhythm": "theo_ngay"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"tiencong/sua", func(t *testing.T, c canh) dichVet {
		c.srv = tiencongSrv(t, c)
		nguoi := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, `INSERT INTO shop.wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd,created_by_person_id)
			VALUES ($1,'ngay','2190-01-02',250000,$2) RETURNING id`, nguoi, c.chu)
		return dichVet{"wage_entry", id, c.chu, "amount_vnd", float64(250000), float64(260000), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/wage-entries/%d", id), c.chu, map[string]any{"amount_vnd": 260000, "reason": "sửa số kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"tiencong/bo", func(t *testing.T, c canh) dichVet {
		c.srv = tiencongSrv(t, c)
		nguoi := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, `INSERT INTO shop.wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd,created_by_person_id)
			VALUES ($1,'ngay','2190-01-02',250000,$2) RETURNING id`, nguoi, c.chu)
		return dichVet{"wage_entry", id, c.chu, "voided_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/wage-entries/%d/voiding", id), c.chu, map[string]any{"reason": "bỏ dòng kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Ba cửa sửa của TQ3-19 (ADR-182 điểm 2 · 3): mức mỗi giờ và giờ thực về.
	{"tiencong/sua_muc", func(t *testing.T, c canh) dichVet {
		c.srv = tiencongSrv(t, c)
		nguoi := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, `INSERT INTO shop.hourly_rate(worker_person_id,effective_date,amount_vnd,created_by_person_id)
			VALUES ($1,'2190-01-02',30000,$2) RETURNING id`, nguoi, c.chu)
		return dichVet{"hourly_rate", id, c.chu, "amount_vnd", float64(30000), float64(32000), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/hourly-rates/%d", id), c.chu, map[string]any{"amount_vnd": 32000, "reason": "sửa mức kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"tiencong/bo_muc", func(t *testing.T, c canh) dichVet {
		c.srv = tiencongSrv(t, c)
		nguoi := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, `INSERT INTO shop.hourly_rate(worker_person_id,effective_date,amount_vnd,created_by_person_id)
			VALUES ($1,'2190-01-02',30000,$2) RETURNING id`, nguoi, c.chu)
		return dichVet{"hourly_rate", id, c.chu, "voided_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/hourly-rates/%d/voiding", id), c.chu, map[string]any{"reason": "bỏ mức kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"chamcong/ghi_gio_ve", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		chamcong.Routes(r, chamcong.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.attendance_day(worker_person_id,work_date) VALUES ($1,'2026-01-05') RETURNING id", worker)
		return dichVet{"attendance_day", id, c.chu, "left_at", nil, "mốc", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/attendance-days/%d/left-at", id), c.chu, map[string]any{"left_at": "2026-01-05T11:00:00+07:00"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Cửa huỷ ô công (NV-05, Claude thêm khi duyệt: TestI018_TapCuaSuaKhopTapCa đòi). Lý do vết là ghi chú huỷ;
	// người làm riêng và ngày xa để không vướng ô sống hay báo nghỉ của ca khác.
	{"chamcong/huy", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		chamcong.Routes(r, chamcong.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.attendance_day(worker_person_id,work_date) VALUES ($1,'2190-01-02') RETURNING id", worker)
		return dichVet{"attendance_day", id, c.chu, "cancelled_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/attendance-days/%d/cancellation", id), c.chu, map[string]any{"cancel_note": "huỷ ô công kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Cửa sửa khoản chi (P3A-01, Claude thêm khi duyệt: TestI018_TapCuaSuaKhopTapCa đòi). Loại tiền riêng
	// để ca không chạm két của ngày nào.
	{"khoanchi/sua", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.expense(expense_category_id,amount_vnd,paid_date) VALUES ($1,1000,'2026-01-05') RETURNING id", loai)
		return dichVet{"expense", id, c.chu, "amount_vnd", float64(1000), float64(2000), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expenses/%d", id), c.chu,
				map[string]any{"expense_category_id": loai, "amount_vnd": 2000, "paid_date": "2026-01-05", "reason": "sửa khoản chi kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// T-248: đổi tên và xoá mềm khoản chi phải giữ đủ ảnh, lý do và người thao tác.
	{"khoanchi/sua_loai", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		return dichVet{"expense_category", id, c.chu, "name", t.Name(), t.Name() + "-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expense-categories/%d", id), c.chu,
				map[string]any{"name": t.Name() + "-mới", "reason": "đổi tên mục chi kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"khoanchi/dat_tra_thang", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,true) RETURNING id", t.Name())
		return dichVet{"expense_category", loai, c.chu, "billed_monthly", false, true, func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expense-categories/%d/billed-monthly", loai), c.chu,
				map[string]any{"billed_monthly": true, "reason": "trả theo tháng kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}}, {"khoanchi/dat_cong_chu_quan", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		return dichVet{"expense_category", loai, c.chu, "owner_wage", false, true, func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expense-categories/%d/owner-wage", loai), c.chu,
				map[string]any{"owner_wage": true, "reason": "công của chủ quán kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"khoanchi/sua_khoan_con", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.expense_item(expense_category_id,name) VALUES ($1,'test-cũ') RETURNING id", loai)
		return dichVet{"expense_item", id, c.chu, "name", "test-cũ", "test-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expense-items/%d", id), c.chu,
				map[string]any{"name": "test-mới", "reason": "đổi tên khoản con kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nguyenlieu/doi_ten_thu", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		name := t.Name() + "-cũ"
		thu := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", name)
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till,tracks_supply) VALUES ($1,false,true) RETURNING id", t.Name())
		con := c.id(t, "INSERT INTO shop.expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES ($1,$2,true,$3) RETURNING id", loai, name, thu)
		return dichVet{"supply_item", thu, c.chu, "name", name, t.Name() + "-mới", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expense-items/%d", con), c.chu,
				map[string]any{"name": t.Name() + "-mới", "reason": "đổi tên thứ kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nguyenlieu/ngung_thu", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		name := t.Name()
		thu := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", name)
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till,tracks_supply) VALUES ($1,false,true) RETURNING id", name)
		con := c.id(t, "INSERT INTO shop.expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES ($1,$2,true,$3) RETURNING id", loai, name, thu)
		return dichVet{"supply_item", thu, c.chu, "deleted_at", nil, "mốc", func() {
			status, body := c.goi(t, "DELETE", fmt.Sprintf("/expense-items/%d", con), c.chu, map[string]any{"reason": "ngừng thứ kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 204)
		}}
	}},
	{"khoanchi/chuyen_muc", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		name := t.Name()
		thu := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", name)
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till,tracks_supply) VALUES ($1,false,true) RETURNING id", name+"-đầu")
		moi := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till,tracks_supply) VALUES ($1,false,true) RETURNING id", name+"-sau")
		con := c.id(t, "INSERT INTO shop.expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES ($1,$2,true,$3) RETURNING id", loai, name, thu)
		return dichVet{"expense_item", con, c.chu, "expense_category_id", float64(loai), float64(moi), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/expense-items/%d/category", con), c.chu,
				map[string]any{"expense_category_id": moi, "reason": "chuyển mục kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"khoanchi/xoa", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		loai := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.expense(expense_category_id,amount_vnd,paid_date) VALUES ($1,1000,'2026-01-05') RETURNING id", loai)
		return dichVet{"expense", id, c.chu, "deleted_at", nil, "mốc", func() {
			status, body := c.goi(t, "DELETE", fmt.Sprintf("/expenses/%d", id), c.chu,
				map[string]any{"reason": "xoá mềm khoản chi kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 204)
		}}
	}},
	{"khoanchi/xoa_danh_muc", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		khoanchi.Routes(r, khoanchi.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.expense_category(name,paid_from_till) VALUES ($1,false) RETURNING id", t.Name())
		con := c.id(t, "INSERT INTO shop.expense_item(expense_category_id,name) VALUES ($1,'test-con') RETURNING id", id)
		return dichVet{"expense_category", id, c.chu, "deleted_at", nil, "mốc", func() {
			status, body := c.goi(t, "DELETE", fmt.Sprintf("/expense-categories/%d", id), c.chu,
				map[string]any{"reason": "xoá mềm mục chi kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 204)
			if c.docSo(t, "SELECT count(*) FROM shop.expense_item WHERE id=$1 AND deleted_at IS NOT NULL AND deleted_by_person_id=$2", con, c.chu) != 1 {
				t.Fatal("xoá mục rỗng phải xoá mềm khoản con cùng người thao tác")
			}
		}}
	}},
	{"nguyenlieu/dat_ti_le", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		nguyenlieu.Routes(r, nguyenlieu.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", t.Name())
		return dichVet{"supply_item", id, c.chu, "reminder_ratio", float64(0.2), float64(0.3), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/supply-items/%d/reminder-ratio", id), c.chu,
				map[string]any{"reminder_ratio": "0.3", "reason": "đặt tỉ lệ kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Cửa sửa ngày bắt đầu (NV-06, Claude thêm: TestI018_TapCuaSuaKhopTapCa đòi). Lý do vết do backend đặt;
	// người làm riêng để không đụng người của ca khác.
	{"nhanvien/sua_ngay_bat_dau", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		nhanvien.Routes(r, nhanvien.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		return dichVet{"person", id, c.chu, "start_date", nil, "2025-10-24", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/people/%d/start-date", id), c.chu, map[string]any{"start_date": "2025-10-24"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nguyenlieu/dat_so_ngay", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		nguyenlieu.Routes(r, nguyenlieu.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", t.Name())
		// TQ-07, ADR-149 điểm 7: NULL (mặc định 3) → 5.
		return dichVet{"supply_item", id, c.chu, "target_days", nil, float64(5), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/supply-items/%d/target-days", id), c.chu,
				map[string]any{"target_days": 5, "reason": "đặt số ngày muốn đủ kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Ba cửa sửa/ẩn của NV-07: lý do cố định do backend đặt, trigger ghi đúng một vết.
	{"nhanvien/sua_danh_gia", func(t *testing.T, c canh) dichVet {
		c.srv = nhanvienSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		created := c.post(t, "/staff-reviews", c.chu, map[string]any{
			"worker_person_id": worker, "period_code": "day", "period_start_date": "2025-10-24", "rating_code": "good",
		})
		canDat(t, created, 201)
		id := created.so(t, "staff_review_id")
		return dichVet{"staff_review", id, c.chu, "rating_code", "good", "ok", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/staff-reviews/%d", id), c.chu, map[string]any{"rating_code": "ok", "remark": nil})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nhanvien/an_danh_gia", func(t *testing.T, c canh) dichVet {
		c.srv = nhanvienSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		created := c.post(t, "/staff-reviews", c.chu, map[string]any{
			"worker_person_id": worker, "period_code": "day", "period_start_date": "2025-10-24", "rating_code": "good",
		})
		canDat(t, created, 201)
		id := created.so(t, "staff_review_id")
		return dichVet{"staff_review", id, c.chu, "hidden_at", nil, "mốc", func() {
			canDat(t, c.post(t, fmt.Sprintf("/staff-reviews/%d/hiding", id), c.chu, map[string]any{}), 200)
		}}
	}},
	{"nhanvien/sua_thuong", func(t *testing.T, c canh) dichVet {
		c.srv = nhanvienSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		than := map[string]any{"worker_person_id": worker, "amount_vnd": 50000, "paid_date": "2025-10-24", "spread_days": 1}
		created := c.post(t, "/holiday-bonuses", c.chu, than)
		canDat(t, created, 201)
		id := created.so(t, "holiday_bonus_id")
		than["spread_days"], than["reason"] = 5, "chia thưởng kiểm vết"
		return dichVet{"holiday_bonus", id, c.chu, "spread_days", float64(1), float64(5), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/holiday-bonuses/%d", id), c.chu, than)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nhanvien/an_ghi_chu", func(t *testing.T, c canh) dichVet {
		c.srv = nhanvienSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		created := c.post(t, "/staff-notes", c.chu, map[string]any{"worker_person_id": worker, "body": "Ghi chú kiểm vết"})
		canDat(t, created, 201)
		id := created.so(t, "staff_note_id")
		return dichVet{"staff_note", id, c.chu, "hidden_at", nil, "mốc", func() {
			canDat(t, c.post(t, fmt.Sprintf("/staff-notes/%d/hiding", id), c.chu, map[string]any{}), 200)
		}}
	}},
	{"nhanvien/danh_dau_tram", func(t *testing.T, c canh) dichVet {
		c.srv = nhanvienSrv(t, c)
		worker := c.id(t, "INSERT INTO shop.person(display_name) VALUES ($1) RETURNING id", t.Name())
		dat := func(co bool) {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/people/%d/stations/quay", worker), c.chu, map[string]any{"can_do": co})
			canDat(t, traLoi{status: status, body: body}, 200)
		}
		dat(true)
		id := c.id(t, "SELECT id FROM shop.station_skill WHERE worker_person_id = $1", worker)
		return dichVet{"station_skill", id, c.chu, "hidden_at", nil, "mốc", func() { dat(false) }}
	}},
	{"nguyenlieu/dat_don_vi", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		nguyenlieu.Routes(r, nguyenlieu.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		id := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", t.Name())
		return dichVet{"supply_item", id, c.chu, "purchase_unit", nil, "kg", func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/supply-items/%d/purchase-unit", id), c.chu, map[string]any{"purchase_unit": "kg"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"nguyenlieu/sua_so", func(t *testing.T, c canh) dichVet {
		r := gin.New()
		r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
		nguyenlieu.Routes(r, nguyenlieu.NewService(c.pool))
		srv := httptest.NewServer(r)
		t.Cleanup(srv.Close)
		c.srv = srv
		thu := c.id(t, "INSERT INTO shop.supply_item(name) VALUES ($1) RETURNING id", t.Name())
		id := c.id(t, "INSERT INTO shop.supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES ($1,'2026-01-05','purchased',10) RETURNING id", thu)
		return dichVet{"supply_day_entry", id, c.chu, "entered_measure", float64(10), float64(12), func() {
			status, body := c.goi(t, "PUT", fmt.Sprintf("/supply-day-entries/%d", id), c.chu, map[string]any{"measure": "12", "reason": "sửa con số kiểm vết"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	// Ba cửa sửa của tài khoản (T-190, Claude thêm khi duyệt: TestI018_TapCuaSuaKhopTapCa đòi).
	{"taikhoan/doi_trang_thai", func(t *testing.T, c canh) dichVet {
		c.srv = taikhoanSrv(t, c, nil)
		testhelper.Session(t, c.quay)
		id := c.docSo(t, "SELECT id FROM shop.account WHERE person_id=$1", c.quay)
		return dichVet{"account", id, c.chu, "status", "hoat_dong", "khoa", func() {
			canDat(t, c.post(t, fmt.Sprintf("/accounts/%d/lock", id), c.chu, map[string]any{}), 200)
		}}
	}},
	{"taikhoan/ket_thuc_phien", func(t *testing.T, c canh) dichVet {
		c.srv = taikhoanSrv(t, c, nil)
		token := testhelper.Session(t, c.quay)
		h := sha256.Sum256([]byte(token))
		id := c.docSo(t, "SELECT id FROM shop.login_session WHERE token_hash=$1", h[:])
		return dichVet{"login_session", id, c.quay, "ended_at", nil, "mốc", func() {
			req, err := http.NewRequestWithContext(c.ctx, "POST", c.srv.URL+"/sessions/current/end", nil)
			if err != nil {
				t.Fatal(err)
			}
			req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: token})
			res, err := http.DefaultClient.Do(req)
			if err != nil {
				t.Fatal(err)
			}
			res.Body.Close()
			if res.StatusCode != 200 {
				t.Fatalf("đăng xuất: %d", res.StatusCode)
			}
		}}
	}},
	{"taikhoan/ghi_google", func(t *testing.T, c canh) dichVet {
		c.srv = taikhoanSrv(t, c, nil)
		testhelper.Session(t, c.quay)
		acc := c.docSo(t, "SELECT id FROM shop.account WHERE person_id=$1", c.quay)
		var id int64
		if err := c.coVet(func(tx pgx.Tx) error {
			// Chỉ chính chủ gắn được Google vào tài khoản đã có (T-566).
			if _, err := tx.Exec(c.ctx, "SELECT set_config('shop.actor_person_id', $1::bigint::text, true)", c.quay); err != nil {
				return err
			}
			return tx.QueryRow(c.ctx, "INSERT INTO shop.account_google_identity (account_id, google_sub_code) VALUES ($1, $2) RETURNING id",
				acc, fmt.Sprintf("sub.vet.%d", acc)).Scan(&id)
		}); err != nil {
			t.Fatal(err)
		}
		return dichVet{"account_google_identity", id, c.chu, "released_at", nil, "mốc", func() {
			canDat(t, c.post(t, fmt.Sprintf("/accounts/%d/google-link/release", acc), c.chu, map[string]any{}), 200)
		}}
	}},
	{"taikhoan/dat_lai", func(t *testing.T, c canh) dichVet {
		thu := &thuVet{}
		c.srv = taikhoanSrv(t, c, thu)
		testhelper.Session(t, c.quay)
		email := fmt.Sprintf("test.%d@session.test", c.quay)
		canDat(t, c.post(t, "/password-reset-requests", 0, map[string]any{"email": email}), 202)
		if thu.ma == "" {
			t.Fatal("không có mã đặt lại")
		}
		h := sha256.Sum256([]byte(thu.ma))
		id := c.docSo(t, "SELECT id FROM shop.password_reset WHERE token_hash=$1", h[:])
		return dichVet{"password_reset", id, c.quay, "used_at", nil, "mốc", func() {
			canDat(t, c.post(t, "/password-resets", 0, map[string]any{"token": thu.ma, "new_password": "mat-khau-vet-moi"}), 200)
		}}
	}},
	// Cửa UPDATE của khách: cùng phép kiểm ảnh/lý do/số vết, actor phải NULL. Từ TKK-02 khach/luu_giao là lớp đệm
	// gọi cửa sổ địa chỉ, không còn câu UPDATE của riêng mình (ADR-156 điểm 10). Mỗi ca gọi cửa sao cho dòng đích chỉ
	// bị một câu UPDATE chạm, vì trigger ghi một vết cho mỗi câu.
	{"khach/doi_ten", func(t *testing.T, c canh) dichVet {
		c, token, id, _ := khachVetSetup(t, c, nil)
		return dichVet{"customer_account", id, 0, "display_name", "Khách kiểm vết", "Khách kiểm vết mới", func() {
			khachVetGoi(t, c, "PUT", "/customer-accounts/current/display-name", token, map[string]any{"display_name": "Khách kiểm vết mới"}, 200)
		}}
	}},
	{"khach/ghi_lien_he", func(t *testing.T, c canh) dichVet {
		c, token, id, _ := khachVetSetup(t, c, nil)
		phone := fmt.Sprintf("09%08d", c.chu%100_000_000)
		return dichVet{"customer_account", id, 0, "phone", nil, phone, func() {
			khachVetGoi(t, c, "PUT", "/customer-accounts/current/phone", token, map[string]any{"phone": phone, "current_password": "mat-khau-vet-1"}, 200)
		}}
	}},
	{"khach/xoa_tai_khoan", func(t *testing.T, c canh) dichVet {
		// Gmail phải được xác nhận: tài khoản chỉ có Gmail chờ không có gì để dời sang deleted_* (câu hỏi mở, TKK-02).
		c, token, id, _ := khachVetSetup(t, c, &thuVet{})
		if _, err := c.owner.Exec(c.ctx, `INSERT INTO shop.customer_google_identity (customer_account_id, google_sub_code) VALUES ($1, $2)`, id, fmt.Sprintf("vet-sub-%d", c.chu)); err != nil {
			t.Fatal(err)
		}
		g := c.docSo(t, "SELECT id FROM shop.customer_google_identity WHERE customer_account_id=$1", id)
		return dichVet{"customer_google_identity", g, 0, "released_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", "/customer-accounts/current/deletion", token, map[string]any{"current_password": "mat-khau-vet-1"}, 200)
		}}
	}},
	{"khach/sua_dia_chi", func(t *testing.T, c canh) dichVet {
		c, token, _, _ := khachVetSetup(t, c, nil)
		id := khachVetDiaChi(t, c, token, "Nhà")
		return dichVet{"customer_delivery_address", id, 0, "address", "Địa chỉ Nhà", "Địa chỉ sửa", func() {
			khachVetGoi(t, c, "PUT", fmt.Sprintf("/customer-accounts/current/delivery-addresses/%d", id), token, map[string]any{
				"label": "Nhà", "recipient_phone": "0912345678", "address": "Địa chỉ sửa"}, 200)
		}}
	}},
	{"khach/bo_dia_chi", func(t *testing.T, c canh) dichVet {
		c, token, _, _ := khachVetSetup(t, c, nil)
		khachVetDiaChi(t, c, token, "Nhà")
		id := khachVetDiaChi(t, c, token, "Công ty")
		return dichVet{"customer_delivery_address", id, 0, "removed_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", fmt.Sprintf("/customer-accounts/current/delivery-addresses/%d/removal", id), token, nil, 200)
		}}
	}},
	{"khach/dat_mac_dinh", func(t *testing.T, c canh) dichVet {
		c, token, _, _ := khachVetSetup(t, c, nil)
		khachVetDiaChi(t, c, token, "Nhà")
		id := khachVetDiaChi(t, c, token, "Công ty")
		return dichVet{"customer_delivery_address", id, 0, "is_default", false, true, func() {
			khachVetGoi(t, c, "POST", fmt.Sprintf("/customer-accounts/current/delivery-addresses/%d/default", id), token, nil, 200)
		}}
	}},
	// Bốn cửa UPDATE của món yêu thích (YT-04, ADR-145, I-045): khách tự sửa, actor phải NULL như cửa khách.
	{"yeuthich/sua_tim", func(t *testing.T, c canh) dichVet {
		c, token, id := yeuthichVetSetup(t, c)
		return dichVet{"customer_favourite_line", id, 0, "removed_at", nil, "mốc", func() {
			khachVetGoi(t, c, "PUT", fmt.Sprintf("/customer-accounts/current/favourites/%d", id), token, yeuthichVetDong(c, 2), 200)
		}}
	}},
	{"yeuthich/bo_tim", func(t *testing.T, c canh) dichVet {
		c, token, id := yeuthichVetSetup(t, c)
		return dichVet{"customer_favourite_line", id, 0, "removed_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", fmt.Sprintf("/customer-accounts/current/favourites/%d/removal", id), token, nil, 200)
		}}
	}},
	{"yeuthich/sua_bo", func(t *testing.T, c canh) dichVet {
		c, token, _ := yeuthichVetSetup(t, c)
		out, _ := khachVetGoi(t, c, "POST", "/customer-accounts/current/favourite-sets", token, map[string]any{
			"kind": "rieng", "name": "Bộ kiểm vết", "lines": []any{yeuthichVetDong(c, 1)}}, 200)
		id := int64(out["favourite_set_id"].(float64))
		return dichVet{"customer_favourite_set", id, 0, "name", "Bộ kiểm vết", "Bộ kiểm vết mới", func() {
			khachVetGoi(t, c, "PUT", fmt.Sprintf("/customer-accounts/current/favourite-sets/%d", id), token, map[string]any{
				"name": "Bộ kiểm vết mới", "lines": []any{yeuthichVetDong(c, 1)}}, 200)
		}}
	}},
	{"yeuthich/xoa_bo", func(t *testing.T, c canh) dichVet {
		c, token, _ := yeuthichVetSetup(t, c)
		out, _ := khachVetGoi(t, c, "POST", "/customer-accounts/current/favourite-sets", token, map[string]any{
			"kind": "da_luu", "name": "Bộ kiểm vết xoá", "lines": []any{yeuthichVetDong(c, 1)}}, 200)
		id := int64(out["favourite_set_id"].(float64))
		return dichVet{"customer_favourite_set", id, 0, "removed_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", fmt.Sprintf("/customer-accounts/current/favourite-sets/%d/removal", id), token, nil, 200)
		}}
	}},
	{"khach/ket_thuc_phien", func(t *testing.T, c canh) dichVet {
		c, token, _, _ := khachVetSetup(t, c, nil)
		h := sha256.Sum256([]byte(token))
		id := c.docSo(t, "SELECT id FROM shop.customer_session WHERE token_hash=$1", h[:])
		return dichVet{"customer_session", id, 0, "ended_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", "/customer-sessions/current/end", token, nil, 200)
		}}
	}},
	{"khach/dat_lai", func(t *testing.T, c canh) dichVet {
		thu := &thuVet{}
		c, _, _, email := khachVetSetup(t, c, thu)
		khachVetGoi(t, c, "POST", "/customer-password-reset-requests", "", map[string]any{"email": email}, 202)
		if thu.ma == "" {
			t.Fatal("không có mã đặt lại khách")
		}
		h := sha256.Sum256([]byte(thu.ma))
		id := c.docSo(t, "SELECT id FROM shop.customer_password_reset WHERE token_hash=$1", h[:])
		return dichVet{"customer_password_reset", id, 0, "used_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", "/customer-password-resets", "", map[string]any{"token": thu.ma, "new_password": "mat-khau-vet-moi"}, 200)
		}}
	}},
	{"khach/xac_nhan", func(t *testing.T, c canh) dichVet {
		thu := &thuVet{}
		r := gin.New()
		khach.Routes(r, khach.NewService(c.pool, thu))
		c.srv = httptest.NewServer(r)
		t.Cleanup(c.srv.Close)
		khachVetGoi(t, c, "POST", "/customer-accounts", "", map[string]any{
			"display_name": "Khách kiểm vết xác nhận", "email": fmt.Sprintf("vet.xn.%d@khach.test", c.chu), "password": "mat-khau-vet-1",
		}, 201)
		if thu.xacNhan == "" {
			t.Fatal("không có mã xác nhận Gmail")
		}
		h := sha256.Sum256([]byte(thu.xacNhan))
		id := c.docSo(t, "SELECT id FROM shop.customer_email_verification WHERE token_hash=$1", h[:])
		return dichVet{"customer_email_verification", id, 0, "used_at", nil, "mốc", func() {
			khachVetGoi(t, c, "POST", "/customer-email-verifications", "", map[string]any{"token": thu.xacNhan}, 200)
		}}
	}},
	// Hai cửa khép khoảng của P3-12 (Claude thêm 2026-10-12 khi duyệt: TestI018_TapCuaSuaKhopTapCa đòi).
	{"nhandon/mo_lai", func(t *testing.T, c canh) dichVet {
		c.srv = nhandonSrv(t, c)
		// Database dùng chung giữa các test: một khoảng đang mở (do test trước để lại) thì khép chính nó.
		id := c.docSo(t, "SELECT coalesce(max(id),0) FROM shop.shop_blind_spell WHERE ended_at IS NULL")
		if id == 0 {
			canDat(t, c.post(t, "/shop-blind/declaration", c.quay, map[string]any{}), http.StatusOK)
			id = c.docSo(t, "SELECT id FROM shop.shop_blind_spell WHERE ended_at IS NULL")
		}
		return dichVet{"shop_blind_spell", id, c.quay, "ended_at", nil, "mốc", func() {
			canDat(t, c.post(t, "/shop-blind/reopening", c.quay, map[string]any{}), http.StatusOK)
		}}
	}},
	{"nhandon/tiep_tuc", func(t *testing.T, c canh) dichVet {
		c.srv = nhandonSrv(t, c)
		id := c.docSo(t, "SELECT coalesce(max(id),0) FROM shop.order_intake_pause WHERE ended_at IS NULL")
		if id == 0 {
			canDat(t, c.post(t, "/order-intake/pause", c.chu, map[string]any{}), http.StatusOK)
			id = c.docSo(t, "SELECT id FROM shop.order_intake_pause WHERE ended_at IS NULL")
		}
		return dichVet{"order_intake_pause", id, c.chu, "ended_at", nil, "mốc", func() {
			canDat(t, c.post(t, "/order-intake/resume", c.chu, map[string]any{}), http.StatusOK)
		}}
	}},
	{"sanxuat/chuyen", func(t *testing.T, c canh) dichVet {
		_, _, don, _ := c.phienDangPhucVu(t, "nguồn")
		_, _, nhan, _ := c.phienDangPhucVu(t, "đích")
		a, b := c.viec(t, don, "pending")[0], c.viec(t, nhan, "pending")[0]
		canDat(t, c.bamMe(t, c.quay, a), 201)
		canDat(t, c.huyDon(t, c.quay, don), 200)
		id := c.docSo(t, "SELECT id FROM shop.production_batch_item WHERE station_job_id=$1", a)
		return dichVet{"production_batch_item", id, c.quay, "station_job_id", float64(a), float64(b), func() { canDat(t, c.chuyen(t, c.quay, [2]int64{a, b}), 201) }}
	}},
	{"sanxuat/huy_ghi_lam_sai", func(t *testing.T, c canh) dichVet {
		_, _, don, _ := c.phienDangPhucVu(t, "làm sai")
		job := c.viec(t, don, "pending")[0]
		canDat(t, c.bamMe(t, c.quay, job), 201)
		canDat(t, c.huyDon(t, c.quay, don), 200)
		r := c.ghiLamSai(t, c.quay, job, nil)
		canDat(t, r, 201)
		id := r.so(t, "wrong_make_note_id")
		return dichVet{"wrong_make_note", id, c.quay, "cancelled_at", nil, "mốc", func() { canDat(t, c.huyGhiChu(t, c.quay, id), 200) }}
	}},
	{"sanxuat/lui_me", func(t *testing.T, c canh) dichVet {
		_, _, don, _ := c.phienDangPhucVu(t, "lùi")
		job := c.viec(t, don, "pending")[0]
		r := c.bamMe(t, c.quay, job)
		canDat(t, r, 201)
		id := r.so(t, "production_batch_id")
		return dichVet{"production_batch", id, c.quay, "rolled_back_at", nil, "mốc", func() { canDat(t, c.luiMe(t, c.quay, id), 200) }}
	}},
	{"vongdoi/chuyen_don", func(t *testing.T, c canh) dichVet {
		ban := c.banMoi(t, "QR")
		r := c.goiQR(t, c.capMaQR(t, ban), dauLanGui(t), c.dong(false))
		canDat(t, r, 201)
		id := r.so(t, "sales_order_id")
		return dichVet{"sales_order", id, c.quay, "status", "pending_confirmation", "cancelled", func() { canDat(t, c.tuChoi(t, c.quay, id), 200) }}
	}},
	{"don/bo_gap", func(t *testing.T, c canh) dichVet {
		ban := c.banMoi(t, "QR")
		r := c.goiQR(t, c.capMaQR(t, ban), dauLanGui(t), c.dong(false))
		canDat(t, r, 201)
		don := r.so(t, "sales_order_id")
		canDat(t, c.duyet(t, c.quay, don), 200)
		status, body := c.goi(t, "POST", fmt.Sprintf("/orders/%d/urgency", don), c.chu, map[string]any{"reason": "staff"})
		canDat(t, traLoi{status: status, body: body}, 200)
		id := c.docSo(t, "SELECT id FROM shop.sales_order_urgency WHERE sales_order_id=$1 AND cleared_at IS NULL", don)
		return dichVet{"sales_order_urgency", id, c.chu, "cleared_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/orders/%d/urgency/clearing", don), c.chu, nil)
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"don/da_goi", func(t *testing.T, c canh) dichVet {
		r := c.post(t, "/online-orders", 0, voiDong(lienHeGiao(), dauLanGui(t), c.dong(false)))
		canDat(t, r, 201)
		don := r.so(t, "sales_order_id")
		canDat(t, c.tuChoi(t, c.quay, don), 200)
		id := c.docSo(t, "SELECT id FROM shop.sales_order_callback WHERE sales_order_id=$1", don)
		return dichVet{"sales_order_callback", id, c.quay, "called_at", nil, "mốc", func() {
			status, body := c.goi(t, "POST", fmt.Sprintf("/orders/%d/callback", don), c.quay, map[string]any{"outcome": "reached"})
			canDat(t, traLoi{status: status, body: body}, 200)
		}}
	}},
	{"don/mang_ve", func(t *testing.T, c canh) dichVet {
		_, _, don, _ := c.phienDangPhucVu(t, "mang về")
		id := c.docSo(t, "SELECT id FROM shop.order_line WHERE sales_order_id=$1 AND parent_order_line_id IS NULL", don)
		return dichVet{"order_line", id, c.quay, "is_takeaway", false, true, func() { canDat(t, c.mangVe(t, c.quay, id, true), 200) }}
	}},
	{"don/needed_at", func(t *testing.T, c canh) dichVet {
		r := c.post(t, "/online-orders", 0, voiDong(lienHeLay(), dauLanGui(t), c.dong(true)))
		canDat(t, r, http.StatusCreated)
		id := r.so(t, "sales_order_id")
		var can time.Time
		if err := c.owner.QueryRow(c.ctx, "SELECT customer_needed_at FROM shop.sales_order WHERE id=$1", id).Scan(&can); err != nil {
			t.Fatal(err)
		}
		goc := don.DongHo
		don.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return can.Add(-time.Hour), nil }
		t.Cleanup(func() { don.DongHo = goc })
		canDat(t, c.duyet(t, c.quay, id), http.StatusOK)
		moi := can.Add(time.Hour)
		return dichVet{"sales_order", id, c.chu, "customer_needed_at", can.Format(time.RFC3339), moi.Format(time.RFC3339), func() {
			canDat(t, c.post(t, fmt.Sprintf("/orders/%d/needed-at", id), c.chu,
				map[string]any{"customer_needed_at": moi.Format(time.RFC3339)}), http.StatusOK)
		}}
	}},
	{"vongdoi/chuyen_phien", func(t *testing.T, c canh) dichVet {
		_, id, don, _ := c.phienDangPhucVu(t, "tính tiền")
		c.xong(t, don)
		return dichVet{"table_session", id, c.quay, "status", "serving", "awaiting_payment", func() { canDat(t, c.tinhTien(t, c.quay, id), 200) }}
	}},
	{"vongdoi/chuyen_viec", func(t *testing.T, c canh) dichVet {
		_, _, don, _ := c.phienDangPhucVu(t, "việc")
		id := c.viec(t, don, "pending")[0]
		return dichVet{"station_job", id, c.quay, "status", "pending", "made", func() { canDat(t, c.bamMe(t, c.quay, id), http.StatusCreated) }}
	}},
	// Chốt sổ gọi model do máy ghi, không người của quán (ADR-139 điểm 5; Claude thêm 2026-11-05 khi duyệt CHAT-03).
	// Nhà giả dừng giữa lần gọi để chụp dòng lúc chưa chốt; goi() thả nhà giả và đợi lượt chốt xong.
	{"troly/chot", func(t *testing.T, c canh) dichVet {
		moc := c.docSo(t, "SELECT coalesce(max(id),0) FROM shop.model_call")
		dangCho, choDi, xong := make(chan struct{}), make(chan struct{}), make(chan struct{})
		gia := troly.MoiNhaGia(func(ctx context.Context, _ troly.GoiModel) (troly.PhanHoi, error) {
			close(dangCho)
			<-choDi
			return troly.PhanHoi{Chu: "ok", TokenVao: 1, TokenRa: 1, BietMucDung: true}, nil
		})
		ch, err := troly.DocCauHinh(func(k string) string {
			if k == "CHAT_MODEL_PROVIDER" {
				return "gia"
			}
			return ""
		})
		if err != nil {
			t.Fatal(err)
		}
		go func() {
			defer close(xong)
			_, _ = troly.MoiLop(c.pool, ch, gia).Luot(c.ctx, "Kiểm vết chốt sổ gọi model", nil, nil)
		}()
		<-dangCho
		id := c.docSo(t, "SELECT id FROM shop.model_call WHERE id > $1 AND settled_at IS NULL ORDER BY id LIMIT 1", moc)
		return dichVet{"model_call", id, 0, "settled_at", nil, "mốc", func() { close(choDi); <-xong }}
	}},
}

func TestI018_MoiCuaSuaCoVet(t *testing.T) {
	for _, ca := range cacCaVet {
		t.Run(ca.cua, func(t *testing.T) {
			c := dungBan(t)
			d := ca.dung(t, c)
			// Vết chụp trong kết nối của cửa (múi giờ quán, QC-15); ảnh thật đọc cùng múi giờ ấy để hai
			// bản in mốc giống nhau từng ký tự.
			var tz string
			if err := c.pool.QueryRow(c.ctx, "SHOW TimeZone").Scan(&tz); err != nil {
				t.Fatal(err)
			}
			if _, err := c.owner.Exec(c.ctx, "SELECT set_config('TimeZone', $1, false)", tz); err != nil {
				t.Fatal(err)
			}
			anh := func() map[string]any {
				var raw []byte
				if err := c.owner.QueryRow(c.ctx, "SELECT to_jsonb(x) FROM shop."+d.bang+" x WHERE id=$1", d.id).Scan(&raw); err != nil {
					t.Fatal(err)
				}
				var out map[string]any
				if err := json.Unmarshal(raw, &out); err != nil {
					t.Fatal(err)
				}
				return out
			}
			truoc := anh()
			moc := c.docSo(t, "SELECT coalesce(max(id),0) FROM shop.record_revision")
			d.goi()
			sau := anh()
			if !reflect.DeepEqual(truoc[d.cot], d.truoc) {
				t.Fatalf("%s trước: %v, cần %v", d.cot, truoc[d.cot], d.truoc)
			}
			if d.sau == "mốc" {
				if s, ok := sau[d.cot].(string); !ok || s == "" {
					t.Fatalf("%s sau phải có mốc: %v", d.cot, sau[d.cot])
				}
			} else if !reflect.DeepEqual(sau[d.cot], d.sau) {
				t.Fatalf("%s sau: %v, cần %v", d.cot, sau[d.cot], d.sau)
			}
			var before, after []byte
			var reason string
			var person *int64
			rows, err := c.owner.Query(c.ctx, `SELECT before_image,after_image,reason,person_id FROM shop.record_revision WHERE id>$1 AND target_table_code=$2 AND target_row=$3`, moc, d.bang, d.id)
			if err != nil {
				t.Fatal(err)
			}
			defer rows.Close()
			count := 0
			for rows.Next() {
				count++
				if err := rows.Scan(&before, &after, &reason, &person); err != nil {
					t.Fatal(err)
				}
				var b, a map[string]any
				if err := json.Unmarshal(before, &b); err != nil {
					t.Fatal(err)
				}
				if err := json.Unmarshal(after, &a); err != nil {
					t.Fatal(err)
				}
				if !reflect.DeepEqual(b, truoc) || !reflect.DeepEqual(a, sau) {
					t.Fatalf("vết khác ảnh thật: %s → %s", before, after)
				}
				if strings.TrimSpace(reason) == "" {
					t.Fatal("vết không có lý do")
				}
				if d.nguoi == 0 {
					if person != nil {
						t.Fatalf("vết khách phải có person_id NULL, được %d", *person)
					}
				} else if person == nil || *person != d.nguoi {
					t.Fatalf("người %v, cần %d", person, d.nguoi)
				}
			}
			if err := rows.Err(); err != nil {
				t.Fatal(err)
			}
			if count != 1 {
				t.Fatalf("cần đúng 1 vết mới của %s/%d, có %d", d.bang, d.id, count)
			}
			t.Logf("%s/%d: %s %v → %v; đủ hai ảnh, lý do, người %d", d.bang, d.id, d.cot, truoc[d.cot], sau[d.cot], d.nguoi)
		})
	}
}

func TestI018_TapCuaSuaKhopTapCa(t *testing.T) {
	files, err := filepath.Glob("../*/sql/*/*.sql")
	if err != nil {
		t.Fatal(err)
	}
	updates := map[string]bool{}
	// Bỏ chú thích trước khi tìm UPDATE; không tính SELECT ... FOR UPDATE.
	comments := regexp.MustCompile(`(?s)/\*.*?\*/|--[^\n]*`)
	update := regexp.MustCompile(`(?i)\bUPDATE\s+(?:shop\.)?[a-z_][a-z_0-9]*\s+SET\b`)
	for _, f := range files {
		raw, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		if update.Match(comments.ReplaceAll(raw, nil)) {
			p := strings.Split(filepath.ToSlash(f), "/")
			updates[p[1]+"/"+p[3]] = true
		}
	}
	cases := map[string]bool{}
	for _, c := range cacCaVet {
		if cases[c.cua] {
			t.Fatalf("trùng ca %s", c.cua)
		}
		cases[c.cua] = true
	}
	// Một cửa có hai chiều sửa thì có hai ca, ca sau ghi thêm chiều trong ngoặc.
	for ten := range cases {
		if cua, _, co := strings.Cut(ten, " ("); co {
			delete(cases, ten)
			cases[cua] = true
		}
	}
	keys := func(m map[string]bool) []string {
		out := []string{}
		for k := range m {
			out = append(out, k)
		}
		sort.Strings(out)
		return out
	}
	if !reflect.DeepEqual(keys(updates), keys(cases)) {
		t.Fatalf("cửa UPDATE = %v\nca test = %v", keys(updates), keys(cases))
	}
	t.Logf("%d cửa UPDATE khớp %d ca", len(updates), len(cases))
}

func nhanvienSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	nhanvien.Routes(r, nhanvien.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// tiencongSrv dựng router riêng cho miền tiencong (QLN-06), cùng cách ghinhanhSrv.
func tiencongSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	tiencong.Routes(r, tiencong.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// ghinhanhSrv dựng router riêng cho miền ghinhanh (QLN-05), cùng cách nhacnhanhSrv.
func ghinhanhSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	ghinhanh.Routes(r, ghinhanh.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// nhanxetSrv dựng router riêng cho miền nhanxet (T-521), cùng cách ghinhanhSrv.
func nhanxetSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	nhanxet.Routes(r, nhanxet.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// nhacnhanhSrv dựng router riêng cho miền nhacnhanh (QLN-04), cùng cách tingiodenSrv.
func nhacnhanhSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	nhacnhanh.Routes(r, nhacnhanh.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// tingiodenSrv dựng router riêng cho miền tingioden (QLN-02), cùng cách baonghiSrv.
func tingiodenSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	tingioden.Routes(r, tingioden.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// baonghiSrv dựng router riêng cho miền baonghi (CHAT-31), cùng cách nhandonSrv.
func baonghiSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	baonghi.Routes(r, baonghi.NewService(c.pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// nhandonSrv dựng router riêng cho miền nhandon, cùng cách ca nguoi/khep_quay dựng miền nguoi.
func nhandonSrv(t *testing.T, c canh) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	nhandon.Routes(r, nhandon.NewService(c.pool, realtime.New(0)))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// thuVet giữ mã đặt lại và mã xác nhận Gmail thay cho dịch vụ gửi thư.
type thuVet struct{ ma, xacNhan string }

func (m *thuVet) SendPasswordReset(_ context.Context, _, token string) error {
	m.ma = token
	return nil
}

func (m *thuVet) SendEmailVerification(_ context.Context, _, link string) error {
	u, err := url.Parse(link)
	if err != nil {
		return err
	}
	m.xacNhan = u.Query().Get("ma")
	return nil
}

func taikhoanSrv(t *testing.T, c canh, thu taikhoan.Mailer) *httptest.Server {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	taikhoan.Routes(r, taikhoan.NewService(c.pool, thu))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	return srv
}

// khachVetSetup đi qua cửa đăng ký thật; không tạo person hay dùng cookie người làm.
func khachVetSetup(t *testing.T, c canh, mail taikhoan.Mailer) (canh, string, int64, string) {
	t.Helper()
	r := gin.New()
	khach.Routes(r, khach.NewService(c.pool, mail))
	c.srv = httptest.NewServer(r)
	t.Cleanup(c.srv.Close)
	email := fmt.Sprintf("vet.%d@khach.test", c.chu)
	out, token := khachVetGoi(t, c, "POST", "/customer-accounts", "", map[string]any{
		"display_name": "Khách kiểm vết", "email": email, "password": "mat-khau-vet-1",
	}, 201)
	if token == "" {
		t.Fatal("đăng ký khách thiếu cookie")
	}
	// ADR-133: Gmail tự gõ còn chờ; chỉ Gmail đã xác nhận mới nhận thư đặt lại.
	if thu, ok := mail.(*thuVet); ok && thu.xacNhan != "" {
		khachVetGoi(t, c, "POST", "/customer-email-verifications", "", map[string]any{"token": thu.xacNhan}, 200)
		thu.xacNhan = ""
	}
	return c, token, int64(out["customer_account_id"].(float64)), email
}

// khachVetDiaChi thêm một địa chỉ qua cửa thật (thêm là INSERT, không tính vào ca UPDATE) và trả id.
func khachVetDiaChi(t *testing.T, c canh, token, label string) int64 {
	t.Helper()
	out, _ := khachVetGoi(t, c, "POST", "/customer-accounts/current/delivery-addresses", token, map[string]any{
		"label": label, "recipient_phone": "0912345678", "address": "Địa chỉ " + label}, 201)
	return int64(out["delivery_address_id"].(float64))
}

// yeuthichVetSetup đăng ký một khách qua cửa thật, gắn thêm cửa yêu thích vào cùng server, rồi thả tim một dòng §4.8.
func yeuthichVetSetup(t *testing.T, c canh) (canh, string, int64) {
	t.Helper()
	r := gin.New()
	khach.Routes(r, khach.NewService(c.pool, nil))
	yeuthich.Routes(r, yeuthich.NewService(c.pool))
	c.srv = httptest.NewServer(r)
	t.Cleanup(c.srv.Close)
	_, token := khachVetGoi(t, c, "POST", "/customer-accounts", "", map[string]any{
		"display_name": "Khách kiểm vết yêu thích", "email": fmt.Sprintf("vet.yt.%d@khach.test", c.chu), "password": "mat-khau-vet-1",
	}, 201)
	if token == "" {
		t.Fatal("đăng ký khách thiếu cookie")
	}
	out, _ := khachVetGoi(t, c, "POST", "/customer-accounts/current/favourites", token, yeuthichVetDong(c, 1), 200)
	return c, token, int64(out["favourite_line_id"].(float64))
}

func yeuthichVetDong(c canh, so int) map[string]any {
	ids := c.mon.chonIDs
	if ids == nil {
		ids = []int64{}
	}
	return map[string]any{"menu_item_id": c.mon.monID, "quantity": so, "option_ids": ids}
}

func khachVetGoi(t *testing.T, c canh, method, path, token string, body any, want int) (map[string]any, string) {
	t.Helper()
	raw, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	req, err := http.NewRequestWithContext(c.ctx, method, c.srv.URL+path, bytes.NewReader(raw))
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.AddCookie(&http.Cookie{Name: authz.CookieKhach, Value: token})
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var out map[string]any
	if err = json.NewDecoder(res.Body).Decode(&out); err != nil {
		t.Fatal(err)
	}
	if res.StatusCode != want {
		t.Fatalf("%s %s: %d %v, muốn %d", method, path, res.StatusCode, out, want)
	}
	var session string
	for _, cookie := range res.Cookies() {
		if cookie.Name == authz.CookieKhach {
			session = cookie.Value
		}
	}
	return out, session
}

// duongDinhKy dựng máy chủ chỉ có cửa việc định kỳ và một việc 7 ngày.
// duongNoMoi đổi máy chủ của cảnh sang hai gói khoản chi và nợ mối, trả một mối mang tên test.
func duongNoMoi(t *testing.T, c *canh) int64 {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	khoanchi.Routes(r, khoanchi.NewService(c.pool))
	nomoi.Routes(r, nomoi.NewService(c.pool))
	c.srv = httptest.NewServer(r)
	t.Cleanup(c.srv.Close)
	return c.id(t, "INSERT INTO shop.supplier(name) VALUES ($1) RETURNING id", t.Name())
}

func duongDinhKy(t *testing.T, c *canh) int64 {
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	dinhky.Routes(r, dinhky.NewService(c.pool))
	c.srv = httptest.NewServer(r)
	t.Cleanup(c.srv.Close)
	return c.id(t, "INSERT INTO shop.recurring_task(name,interval_days,created_by_person_id) VALUES ('test-việc '||gen_random_uuid(),7,$1) RETURNING id", c.chu)
}

// duongBaiHoc đổi máy chủ của cảnh sang cửa đào tạo, trả một bài mang tên test.
func duongBaiHoc(t *testing.T, c *canh) int64 {
	t.Helper()
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(c.pool)))
	daotao.Routes(r, daotao.NewService(c.pool, t.TempDir()))
	c.srv = httptest.NewServer(r)
	t.Cleanup(c.srv.Close)
	return c.id(t, "INSERT INTO shop.training_lesson(section_code,name,steps,pass_criteria,submission_code) VALUES ('chung',$1,'a','b',gen_random_uuid()::text) RETURNING id", t.Name())
}
