// T-610: menu nhiều món vẫn đọc bằng số câu cố định, và giá trên menu vẫn là con số của tính thử (I-013).
package gia_test

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"

	"banhcuon/be/internal/gia"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// napMenuLon dựng soMon món (mỗi món hai thành phần, ba nhóm lựa chọn, nhóm Lượng nhân chỉ có khi nhân khác Chay), sáu danh mục
// và soCombo combo, mỗi combo ba món. Số ở đây là số giả. Trả hàm ngừng bán và ẩn hết những thứ vừa dựng.
func napMenuLon(tb testing.TB, k khung, soMon, soCombo int) func() {
	tb.Helper()
	ten := fmt.Sprintf(" · %s %d", tb.Name(), time.Now().UnixNano()) // chạy lại trên cùng database không trùng tên
	var mon, combo []int64
	if err := k.coVet(func(tx pgx.Tx) error {
		q := func(sql string, args ...any) int64 {
			var id int64
			if err := tx.QueryRow(k.ctx, sql, args...).Scan(&id); err != nil {
				tb.Fatalf("%s: %v", sql, err)
			}
			return id
		}
		nhom := func(tenNhom string, nhan bool, so int) (int64, []int64) {
			g := q(`INSERT INTO shop.option_group (name, chooses_filling) VALUES ($1, $2) RETURNING id`, tenNhom+ten, nhan)
			var ids []int64
			for i := range so {
				ids = append(ids, q(`INSERT INTO shop.menu_option (option_group_id, name, surcharge_vnd) VALUES ($1, $2, $3) RETURNING id`, g, fmt.Sprintf("test-%d", i), i*1000))
			}
			return g, ids
		}
		gNhan, nhan := nhom("test-Nhân", true, 4)
		gLuong, _ := nhom("test-Lượng nhân", false, 3)
		gRau, _ := nhom("test-Rau", false, 3)
		for _, o := range nhan[1:] {
			q(`INSERT INTO shop.option_group_prerequisite (option_group_id, menu_option_id) VALUES ($1, $2) RETURNING id`, gLuong, o)
		}
		var danhMuc []int64
		for i := range 6 {
			danhMuc = append(danhMuc, q(`INSERT INTO shop.menu_category (name) VALUES ($1) RETURNING id`, fmt.Sprintf("test-danh mục %d%s", i, ten)))
		}
		for i := range soMon {
			m := q(`INSERT INTO shop.menu_item (name) VALUES ($1) RETURNING id`, fmt.Sprintf("test-món %02d%s", i, ten))
			mon = append(mon, m)
			for j, coNhan := range []bool{true, false} {
				c := q(`INSERT INTO shop.menu_component (name, base_price_vnd, takes_filling) VALUES ($1, $2, $3) RETURNING id`, fmt.Sprintf("test-phần %d.%d%s", i, j, ten), 5000+i*100, coNhan)
				q(`INSERT INTO shop.menu_item_component (menu_item_id, menu_component_id, quantity) VALUES ($1, $2, $3) RETURNING id`, m, c, 1+i%4)
			}
			for _, g := range []int64{gNhan, gLuong, gRau} {
				q(`INSERT INTO shop.menu_item_option_group (menu_item_id, option_group_id) VALUES ($1, $2) RETURNING id`, m, g)
			}
			q(`INSERT INTO shop.menu_item_category (menu_item_id, menu_category_id) VALUES ($1, $2) RETURNING menu_item_id`, m, danhMuc[i%6])
		}
		for i := range soCombo {
			c := q(`INSERT INTO shop.menu_combo (name, price_vnd) VALUES ($1, 50000) RETURNING id`, fmt.Sprintf("test-combo %02d%s", i, ten))
			combo = append(combo, c)
			for j := range min(3, soMon) {
				x := q(`INSERT INTO shop.menu_combo_item (menu_combo_id, menu_item_id, quantity) VALUES ($1, $2, 1) RETURNING id`, c, mon[(i+j)%soMon])
				q(`INSERT INTO shop.menu_combo_item_option_surcharge (menu_combo_item_id, menu_option_id, surcharge_vnd) VALUES ($1, $2, 2000) RETURNING id`, x, nhan[1])
			}
		}
		return nil
	}); err != nil {
		tb.Fatal(err)
	}
	return func() {
		if err := k.coVet(func(tx pgx.Tx) error {
			if _, err := tx.Exec(k.ctx, `UPDATE shop.menu_combo SET hidden_at = now(), hidden_by_person_id = shop.actor_person_id() WHERE id = ANY($1)`, combo); err != nil {
				return err
			}
			_, err := tx.Exec(k.ctx, `UPDATE shop.menu_item SET discontinued_at = now() WHERE id = ANY($1)`, mon)
			return err
		}); err != nil {
			tb.Error(err)
		}
	}
}

type demCau struct{ n atomic.Int64 }

func (d *demCau) TraceQueryStart(ctx context.Context, _ *pgx.Conn, _ pgx.TraceQueryStartData) context.Context {
	d.n.Add(1)
	return ctx
}
func (d *demCau) TraceQueryEnd(context.Context, *pgx.Conn, pgx.TraceQueryEndData) {}

func TestI013_MenuNhieuMonVanDocBangSoCauCoDinh(t *testing.T) {
	k := dung(t)
	cfg, err := pgxpool.ParseConfig(testhelper.AppDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	dem := &demCau{}
	cfg.ConnConfig.Tracer = dem
	pool, err := pgxpool.NewWithConfig(k.ctx, cfg)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	r := gin.New()
	gia.Routes(r, gia.NewService(pool))
	doc := func() (int64, map[string]any) {
		truoc := dem.n.Load()
		srv := httptest.NewServer(r)
		defer srv.Close()
		kq := khung{ctx: k.ctx, srv: srv}.goi(t, "GET", "/menu", nil)
		if kq.status != http.StatusOK {
			t.Fatalf("GET /menu: %d %v", kq.status, kq.body)
		}
		return dem.n.Load() - truoc, kq.body
	}
	soIt, itMon := doc()
	don := napMenuLon(t, k, 12, 8)
	defer don()
	soNhieu, nhieuMon := doc()
	them := len(nhieuMon["items"].([]any)) - len(itMon["items"].([]any))
	t.Logf("câu hỏi database: %d khi menu ít món, %d khi thêm %d món và 8 combo", soIt, soNhieu, them)
	if them != 12 {
		t.Fatalf("menu phải thêm đúng 12 món, thêm %d", them)
	}
	if soNhieu != soIt {
		t.Fatalf("số câu tăng theo menu: %d ⇒ %d", soIt, soNhieu)
	}
	// Mỗi giá trên menu là con số tính thử trả cho đúng tổ hợp ấy; món giả có 3×(1 + 3×3) = 30 tổ hợp đúng.
	var dongs []map[string]any
	var kyVong []int64
	for _, x := range nhieuMon["items"].([]any) {
		m := x.(map[string]any)
		gias := m["prices"].([]any)
		if len(m["option_groups"].([]any)) == 3 && len(gias) != 30 {
			t.Fatalf("%v: muốn 30 tổ hợp, nhận %d", m["item_name"], len(gias))
		}
		for _, g := range gias {
			p := g.(map[string]any)
			dongs = append(dongs, map[string]any{"menu_item_id": m["menu_item_id"], "quantity": 1, "option_ids": p["option_ids"]})
			kyVong = append(kyVong, so(t, p["unit_price_vnd"], "unit_price_vnd"))
		}
	}
	for dau := 0; dau < len(dongs); dau += 60 {
		cuoi := min(dau+60, len(dongs))
		kq := tinhThu(k, t, dongs[dau:cuoi]...)
		if kq.status != http.StatusOK {
			t.Fatalf("tính thử: %d %v", kq.status, kq.body)
		}
		for i := range cuoi - dau {
			if got := so(t, dongThu(t, kq, i)["unit_price_vnd"], "unit_price_vnd"); got != kyVong[dau+i] {
				t.Fatalf("%v: menu %d, tính thử %d", dongs[dau+i], kyVong[dau+i], got)
			}
		}
	}
}

// BenchmarkMenu40Mon25Combo đo GET /menu trên menu cỡ quán có thể tới (T-610). Database như bộ kiểm, cùng ba biến môi trường:
//
//	go test ./internal/gia -run '^$' -bench Menu40Mon -benchtime 30x
func BenchmarkMenu40Mon25Combo(b *testing.B) {
	ctx := context.Background()
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(b))
	if err != nil {
		b.Fatal(err)
	}
	defer owner.Close(ctx)
	pool, err := postgres.Open(ctx, testhelper.AppDSN(b), testhelper.ShopTZ(b))
	if err != nil {
		b.Fatal(err)
	}
	defer pool.Close()
	r := gin.New()
	gia.Routes(r, gia.NewService(pool))
	don := napMenuLon(b, khung{ctx: ctx, owner: owner}, 40, 25)
	defer don()
	doc := func(b *testing.B) {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest("GET", "/menu", nil))
		if w.Code != http.StatusOK {
			raw, _ := io.ReadAll(w.Body)
			b.Errorf("GET /menu: %d %s", w.Code, raw)
		}
	}
	// ms/lâu_nhất là lượt chậm nhất trong cả lần đo, không phải trung bình.
	do := func(cungLuc int) func(*testing.B) {
		return func(b *testing.B) {
			var lauNhat time.Duration
			for b.Loop() {
				xong := make(chan time.Duration, cungLuc)
				for range cungLuc {
					go func() {
						luc := time.Now()
						doc(b)
						xong <- time.Since(luc)
					}()
				}
				for range cungLuc {
					lauNhat = max(lauNhat, <-xong)
				}
			}
			b.ReportMetric(float64(lauNhat.Microseconds())/1000, "ms/lâu_nhất")
		}
	}
	b.Run("mot_luot", do(1))
	b.Run("muoi_luot_cung_luc", do(10))
}
