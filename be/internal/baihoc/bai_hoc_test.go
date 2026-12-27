package baihoc_test

// TKY-13 — sổ bài học qua HTTP trên PostgreSQL thật: ghi, gửi lại, đọc kèm kết quả, ẩn có vết; chỉ chủ quán. Luật kết quả trước, sau ở
// be/internal/tongket/so_do_test.go; vế tầng 1 ở db/tests/tky13_improvement_trial.sql.

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/baihoc"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	ctx   context.Context
	srv   *httptest.Server
	owner *pgx.Conn
	chu   int64
	nv    int64
}

func (k khung) coVet(fn func(pgx.Tx) error) error {
	return pgx.BeginFunc(k.ctx, k.owner, func(tx pgx.Tx) error {
		if _, err := tx.Exec(k.ctx, `WITH co AS (SELECT id FROM shop.person WHERE display_name = 'test-người dựng dữ liệu' ORDER BY id LIMIT 1),
			moi AS (INSERT INTO shop.person (display_name) SELECT 'test-người dựng dữ liệu' WHERE NOT EXISTS (SELECT 1 FROM co) RETURNING id)
			SELECT set_config('shop.actor_person_id', id::text, true), set_config('shop.revision_reason', 'test-dựng dữ liệu', true)
			FROM (SELECT id FROM co UNION ALL SELECT id FROM moi) p`); err != nil {
			return err
		}
		return fn(tx)
	})
}

func (k khung) so(t *testing.T, sql string, args ...any) int64 {
	t.Helper()
	var n int64
	if err := k.coVet(func(tx pgx.Tx) error { return tx.QueryRow(k.ctx, sql, args...).Scan(&n) }); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
	return n
}

func (k khung) chuoi(t *testing.T, sql string, args ...any) string {
	t.Helper()
	var s string
	if err := k.coVet(func(tx pgx.Tx) error { return tx.QueryRow(k.ctx, sql, args...).Scan(&s) }); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
	return s
}

var dem int

func (k khung) nguoi(t *testing.T, ten string, chu bool) int64 {
	t.Helper()
	id := k.so(t, "INSERT INTO shop.person (display_name, is_owner) VALUES ($1, $2) RETURNING id", ten+" · "+t.Name(), chu)
	dem++
	u := fmt.Sprintf("tky13-%d-%d", id, dem)
	role := "quay"
	if chu {
		role = "owner"
	}
	k.so(t, `INSERT INTO shop.account (username, email, requested_display_name, status, person_id, role_code, decided_at,
		decided_by_person_id) VALUES ($1, $1 || '@vi-du.test', $2, 'hoat_dong', $3, $4, now(), $3) RETURNING id`, u, ten, id, role)
	return id
}

func dung(t *testing.T) khung {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	t.Cleanup(cancel)
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { owner.Close(context.Background()) })
	r := gin.New()
	r.HandleMethodNotAllowed = true
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	baihoc.Routes(r, baihoc.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)

	k := khung{ctx: ctx, srv: srv, owner: owner}
	k.chu = k.nguoi(t, "test-chủ quán", true)
	k.nv = k.nguoi(t, "test-người làm", false)
	for _, id := range []int64{k.chu, k.nv} {
		testhelper.Session(t, id)
	}
	return k
}

type traVe struct {
	status int
	raw    string
	body   map[string]any
}

func (k khung) goi(t *testing.T, method, path string, nguoi int64, body any) traVe {
	t.Helper()
	var raw []byte
	if body != nil {
		var err error
		if raw, err = json.Marshal(body); err != nil {
			t.Fatal(err)
		}
	}
	req, err := http.NewRequestWithContext(k.ctx, method, k.srv.URL+path, bytes.NewReader(raw))
	if err != nil {
		t.Fatal(err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if nguoi != 0 {
		req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, nguoi)})
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var buf bytes.Buffer
	_, _ = buf.ReadFrom(res.Body)
	out := traVe{status: res.StatusCode, raw: buf.String(), body: map[string]any{}}
	_ = json.Unmarshal(buf.Bytes(), &out.body)
	t.Logf("%s %s ⇒ %d %s", method, path, out.status, out.raw)
	return out
}

func canDat(t *testing.T, r traVe, status int) {
	t.Helper()
	if r.status != status {
		t.Fatalf("muốn %d, nhận %d %s", status, r.status, r.raw)
	}
}

func tuChoi(t *testing.T, r traVe, status int, code, field string) {
	t.Helper()
	if r.status != status || r.body["code"] != code || (field != "" && r.body["field"] != field) {
		t.Fatalf("muốn %d %s field=%q, nhận %d %s", status, code, field, r.status, r.raw)
	}
}

const duong = "/improvement-trials"

func dau(n int) string { return fmt.Sprintf("33333333-3333-4333-8333-%012d", n) }

func than(sua map[string]any) map[string]any {
	out := map[string]any{"body": "Gói nước chấm trước 06:30", "metric_code": "peak_wait", "submission_code": dau(1)}
	for k, v := range sua {
		if v == nil {
			delete(out, k)
		} else {
			out[k] = v
		}
	}
	return out
}

func (k khung) viec(t *testing.T) []any {
	t.Helper()
	r := k.goi(t, "GET", duong, k.chu, nil)
	canDat(t, r, 200)
	ds, ok := r.body["trials"].([]any)
	if !ok || r.body["read_at"] == nil {
		t.Fatalf("sổ sai hình: %s", r.raw)
	}
	return ds
}

func TestI024_SoBaiHocGhiGuiLaiKhongRaHaiDong(t *testing.T) {
	k := dung(t)
	truoc := len(k.viec(t))
	r := k.goi(t, "POST", duong, k.chu, than(nil))
	canDat(t, r, 201)
	homNay := k.chuoi(t, "SELECT to_char((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD')")
	kq := r.body["result"].(map[string]any)
	if r.body["start_date"] != homNay || r.body["fix_code"] != nil || r.body["dish_name"] != nil || kq["outcome"] != "trying" || kq["after"] != nil || kq["change_percent"] != nil {
		t.Fatalf("%s", r.raw)
	}
	lai := k.goi(t, "POST", duong, k.chu, than(nil))
	canDat(t, lai, 200)
	if lai.body["improvement_trial_id"] != r.body["improvement_trial_id"] {
		t.Fatalf("gửi lại ra việc khác: %s", lai.raw)
	}
	for _, sua := range []map[string]any{{"body": "Khác"}, {"metric_code": "revenue"}, {"fix_code": "waiting"}} {
		tuChoi(t, k.goi(t, "POST", duong, k.chu, than(sua)), 409, "submission_code_conflict", "")
	}
	if n := len(k.viec(t)); n != truoc+1 {
		t.Fatalf("gửi lại ra %d dòng mới", n-truoc)
	}
	// Tám lần gửi cùng lúc cùng dấu: một dòng, mọi lời đáp trỏ về dòng ấy.
	ma := make(chan any, 8)
	for range 8 {
		go func() {
			raw, _ := json.Marshal(than(map[string]any{"submission_code": dau(2)}))
			req, _ := http.NewRequestWithContext(k.ctx, "POST", k.srv.URL+duong, bytes.NewReader(raw))
			req.Header.Set("Content-Type", "application/json")
			req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, k.chu)})
			res, err := http.DefaultClient.Do(req)
			if err != nil {
				ma <- err
				return
			}
			defer res.Body.Close()
			var x map[string]any
			_ = json.NewDecoder(res.Body).Decode(&x)
			ma <- x["improvement_trial_id"]
		}()
	}
	mot := <-ma
	for range 7 {
		if x := <-ma; x != mot || x == nil {
			t.Fatalf("hai lời đáp khác nhau: %v %v", mot, x)
		}
	}
	if n := len(k.viec(t)); n != truoc+2 {
		t.Fatalf("gửi cùng lúc ra %d dòng", n-truoc-1)
	}
}

func TestI018_SoBaiHocAnCoVetKhongXoa(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "POST", duong, k.chu, than(map[string]any{"submission_code": dau(3), "fix_code": "waiting"}))
	canDat(t, r, 201)
	id := int64(r.body["improvement_trial_id"].(float64))
	an := fmt.Sprintf("%s/%d/hiding", duong, id)
	tuChoi(t, k.goi(t, "POST", an, k.nv, nil), 403, "owner_only", "")
	canDat(t, k.goi(t, "POST", an, k.chu, nil), 200)
	for _, x := range k.viec(t) {
		if x.(map[string]any)["improvement_trial_id"] == float64(id) {
			t.Fatal("việc đã ẩn vẫn ở sổ")
		}
	}
	tuChoi(t, k.goi(t, "POST", an, k.chu, nil), 404, "improvement_trial_not_found", "")
	tuChoi(t, k.goi(t, "POST", duong+"/0/hiding", k.nv, nil), 400, "invalid_request", "improvement_trial_id")
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code='improvement_trial' AND target_row=$1 AND reason='baihoc/an' AND person_id=$2", id, k.chu); n != 1 {
		t.Fatalf("ẩn để lại %d vết", n)
	}
	// Dấu của việc đã ẩn gửi lại vẫn trả việc ấy, không sống dậy thành dòng mới.
	canDat(t, k.goi(t, "POST", duong, k.chu, than(map[string]any{"submission_code": dau(3), "fix_code": "waiting"})), 200)
}

func TestQC14_SoBaiHocHinhTruocQuyen(t *testing.T) {
	k := dung(t)
	mon := k.so(t, "INSERT INTO shop.menu_item(name) VALUES ('test-tky13 giò '||clock_timestamp()) RETURNING id")
	for _, c := range []struct {
		sua map[string]any
		o   string
	}{
		{map[string]any{"body": nil}, "body"}, {map[string]any{"body": "  "}, "body"}, {map[string]any{"body": strings.Repeat("á", 501)}, "body"},
		{map[string]any{"metric_code": nil}, "metric_code"}, {map[string]any{"metric_code": "may_man"}, "metric_code"},
		{map[string]any{"metric_code": "dish_quantity"}, "menu_item_id"}, {map[string]any{"menu_item_id": mon}, "menu_item_id"},
		{map[string]any{"menu_combo_id": 1}, "menu_combo_id"}, {map[string]any{"metric_code": "dish_quantity", "menu_item_id": mon, "menu_combo_id": 1}, "menu_combo_id"},
		{map[string]any{"fix_code": "khac"}, "fix_code"}, {map[string]any{"submission_code": nil}, "submission_code"}, {map[string]any{"submission_code": "X"}, "submission_code"},
	} {
		tuChoi(t, k.goi(t, "POST", duong, k.nv, than(c.sua)), 400, "invalid_request", c.o)
	}
	for _, c := range []struct{ method string }{{"GET"}, {"POST"}} {
		var b any
		if c.method == "POST" {
			b = than(map[string]any{"submission_code": dau(4)})
		}
		tuChoi(t, k.goi(t, c.method, duong, 0, b), 401, "unauthenticated", "")
		tuChoi(t, k.goi(t, c.method, duong, k.nv, b), 403, "owner_only", "")
	}
	do := map[string]any{"metric_code": "dish_quantity", "submission_code": dau(5), "fix_code": "dish_down"}
	do["menu_item_id"] = 999999999
	tuChoi(t, k.goi(t, "POST", duong, k.chu, than(do)), 404, "menu_item_not_found", "")
	do["menu_item_id"] = nil
	do["menu_combo_id"] = 999999999
	tuChoi(t, k.goi(t, "POST", duong, k.chu, than(do)), 404, "menu_combo_not_found", "")
	do["menu_item_id"], do["menu_combo_id"] = mon, nil
	r := k.goi(t, "POST", duong, k.chu, than(do))
	canDat(t, r, 201)
	if ten, _ := r.body["dish_name"].(string); !strings.HasPrefix(ten, "test-tky13 giò") || r.body["menu_item_id"] != float64(mon) || r.body["fix_code"] != "dish_down" {
		t.Fatalf("%s", r.raw)
	}
}
