package dinhky_test

// TKY-20 — việc định kỳ qua HTTP trên PostgreSQL thật: thêm, sửa, ẩn, đánh dấu đã làm, bỏ đánh dấu; chỉ chủ quán. Vế tầng 1 ở db/tests/tky20_recurring_task.sql.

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

	"banhcuon/be/internal/dinhky"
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
	u := fmt.Sprintf("tky20-%d-%d", id, dem)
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
	dinhky.Routes(r, dinhky.NewService(pool))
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

func canMa(t *testing.T, r traVe, status int, code, field string) {
	t.Helper()
	canDat(t, r, status)
	co, _ := r.body["field"].(string)
	if r.body["code"] != code || co != field {
		t.Fatalf("mã %v ô %q, cần %s ô %q", r.body["code"], co, code, field)
	}
}

// ngay trả ngày Việt Nam cách hôm nay n ngày, theo đồng hồ database.
func (k khung) ngay(t *testing.T, n int) string {
	t.Helper()
	return k.chuoi(t, "SELECT ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + $1::int)::text", n)
}

func (k khung) them(t *testing.T, ten string, cach int) string {
	t.Helper()
	r := k.goi(t, "POST", "/recurring-tasks", k.chu, map[string]any{"name": ten, "interval_days": cach})
	canDat(t, r, 201)
	if r.body["status"] != dinhky.ChuaGhi || r.body["due_date"] != nil || r.body["last_done_date"] != nil {
		t.Fatalf("việc mới phải chưa có lần làm, chưa có ngày hẹn: %s", r.raw)
	}
	return fmt.Sprintf("/recurring-tasks/%.0f", r.body["recurring_task_id"])
}

func (k khung) danhDau(t *testing.T, viec, ngay string, status int) traVe {
	t.Helper()
	r := k.goi(t, "POST", viec+"/completions", k.chu, map[string]any{"done_date": ngay})
	canDat(t, r, status)
	return r
}

func can(t *testing.T, r traVe, ten string, muon any) {
	t.Helper()
	if co := r.body[ten]; fmt.Sprint(co) != fmt.Sprint(muon) {
		t.Fatalf("%s = %v, cần %v: %s", ten, co, muon, r.raw)
	}
}

// ADR-187 điểm 6: ngày hẹn = lần làm gần nhất + khoảng cách, tính lúc đọc; đổi khoảng cách là ngày hẹn đổi theo.
func TestQC14_NgayHenTinhTuLanGanNhat(t *testing.T) {
	k := dung(t)
	viec := k.them(t, "test-Rửa máy hút khói "+t.Name(), 14)
	r := k.danhDau(t, viec, k.ngay(t, -20), 201)
	can(t, r, "status", dinhky.QuaHen)
	can(t, r, "days_overdue", 6)
	can(t, r, "due_date", k.ngay(t, -6))
	r = k.danhDau(t, viec, k.ngay(t, -14), 201)
	can(t, r, "status", dinhky.DenHen)
	can(t, r, "days_overdue", nil)
	can(t, r, "due_date", k.ngay(t, 0))
	// Ghi bù một lần cũ hơn thì lần gần nhất và ngày hẹn không đổi.
	r = k.danhDau(t, viec, k.ngay(t, -40), 201)
	can(t, r, "last_done_date", k.ngay(t, -14))
	r = k.goi(t, "PUT", viec, k.chu, map[string]any{"name": "test-Rửa máy " + t.Name(), "interval_days": 30})
	canDat(t, r, 200)
	can(t, r, "status", dinhky.ChuaToi)
	can(t, r, "due_date", k.ngay(t, 16))
}

// A1: đánh dấu hai lần một ngày vẫn là một lần làm; bỏ đánh dấu thì về lần trước.
func TestQC14_DanhDauHaiLanMotNgayChiMotLan(t *testing.T) {
	k := dung(t)
	viec, nay := k.them(t, "test-Kiểm bình ga "+t.Name(), 60), k.ngay(t, 0)
	truoc := k.danhDau(t, viec, k.ngay(t, -61), 201)
	dau := k.danhDau(t, viec, nay, 201)
	lai := k.danhDau(t, viec, nay, 200)
	can(t, lai, "last_completion_id", fmt.Sprint(dau.body["last_completion_id"]))
	id := strings.TrimPrefix(viec, "/recurring-tasks/")
	if n := k.so(t, "SELECT count(*) FROM shop.recurring_task_completion WHERE recurring_task_id = $1::bigint AND done_date = $2::text::date", id, nay); n != 1 {
		t.Fatalf("có %d lần làm cùng ngày", n)
	}
	bo := fmt.Sprintf("%s/completions/%.0f/voiding", viec, dau.body["last_completion_id"])
	r := k.goi(t, "POST", bo, k.chu, nil)
	canDat(t, r, 200)
	can(t, r, "last_done_date", truoc.body["last_done_date"])
	can(t, r, "status", dinhky.QuaHen)
	canMa(t, k.goi(t, "POST", bo, k.chu, nil), 404, "recurring_task_completion_not_found", "")
	k.danhDau(t, viec, nay, 201)
	// Lần làm của việc khác không bỏ được qua đường của việc này.
	khac := k.them(t, "test-Việc khác "+t.Name(), 5)
	lan := k.danhDau(t, khac, nay, 201).body["last_completion_id"]
	canMa(t, k.goi(t, "POST", fmt.Sprintf("%s/completions/%.0f/voiding", viec, lan), k.chu, nil), 404, "recurring_task_completion_not_found", "")
}

// Hai lần bấm chạy cùng lúc vẫn chỉ ra một lần làm.
func TestQC14_HaiLanDanhDauCungLuc(t *testing.T) {
	k := dung(t)
	viec, nay := k.them(t, "test-Cùng lúc "+t.Name(), 7), k.ngay(t, 0)
	ma := make(chan int, 6)
	for range 6 {
		go func() { ma <- k.goi(t, "POST", viec+"/completions", k.chu, map[string]any{"done_date": nay}).status }()
	}
	dem := map[int]int{}
	for range 6 {
		dem[<-ma]++
	}
	if dem[201] != 1 || dem[200] != 5 {
		t.Fatalf("mã trả về %v, cần một 201 và năm 200", dem)
	}
}

func TestQC14_DanhSachXepTheoNgayHenVaDemViecToiHen(t *testing.T) {
	k := dung(t)
	truoc := k.goi(t, "GET", "/recurring-tasks", k.chu, nil)
	canDat(t, truoc, 200)
	chua, sau, qua := k.them(t, "test-chưa ghi "+t.Name(), 3), k.them(t, "test-sau "+t.Name(), 9), k.them(t, "test-quá "+t.Name(), 3)
	k.danhDau(t, sau, k.ngay(t, 0), 201)
	k.danhDau(t, qua, k.ngay(t, -5), 201)
	r := k.goi(t, "GET", "/recurring-tasks", k.chu, nil)
	canDat(t, r, 200)
	if r.body["due_count"].(float64) != truoc.body["due_count"].(float64)+1 {
		t.Fatalf("due_count %v rồi %v: chưa ghi lần nào không phải tới hẹn", truoc.body["due_count"], r.body["due_count"])
	}
	thuTu := ""
	for _, v := range r.body["tasks"].([]any) {
		duong := fmt.Sprintf("/recurring-tasks/%.0f", v.(map[string]any)["recurring_task_id"])
		for ten, x := range map[string]string{"quá ": qua, "sau ": sau, "chưa ": chua} {
			if x == duong {
				thuTu += ten
			}
		}
	}
	if thuTu != "quá sau chưa " {
		t.Fatalf("thứ tự %q", thuTu)
	}
}

func TestQC14_AnViecRoiKhongDungDuocNua(t *testing.T) {
	k := dung(t)
	ten := "test-Ẩn " + t.Name()
	viec := k.them(t, ten, 3)
	canMa(t, k.goi(t, "POST", "/recurring-tasks", k.chu, map[string]any{"name": "  " + ten + " ", "interval_days": 9}), 409, "recurring_task_name_taken", "")
	canDat(t, k.goi(t, "POST", viec+"/hiding", k.chu, nil), 200)
	if ds := k.goi(t, "GET", "/recurring-tasks", k.chu, nil); strings.Contains(ds.raw, ten) {
		t.Fatal("việc đã ẩn còn trong danh sách")
	}
	canMa(t, k.goi(t, "POST", viec+"/hiding", k.chu, nil), 404, "recurring_task_not_found", "")
	canMa(t, k.goi(t, "PUT", viec, k.chu, map[string]any{"name": "a", "interval_days": 1}), 404, "recurring_task_not_found", "")
	canMa(t, k.goi(t, "POST", viec+"/completions", k.chu, map[string]any{"done_date": k.ngay(t, 0)}), 404, "recurring_task_not_found", "")
	k.them(t, ten, 3)
}

func TestQC14_TuChoiHinhSaiVaNguoiKhac(t *testing.T) {
	k := dung(t)
	viec, tot := k.them(t, "test-Hình "+t.Name(), 3), map[string]any{"name": "test-x", "interval_days": 3}
	for _, x := range []struct {
		than  map[string]any
		field string
	}{
		{map[string]any{"interval_days": 3}, "name"}, {map[string]any{"name": "  ", "interval_days": 3}, "name"},
		{map[string]any{"name": strings.Repeat("á", 101), "interval_days": 3}, "name"}, {map[string]any{"name": "a"}, "interval_days"},
		{map[string]any{"name": "a", "interval_days": 0}, "interval_days"}, {map[string]any{"name": "a", "interval_days": 3661}, "interval_days"},
	} {
		canMa(t, k.goi(t, "POST", "/recurring-tasks", k.chu, x.than), 400, "invalid_request", x.field)
		canMa(t, k.goi(t, "PUT", viec, k.chu, x.than), 400, "invalid_request", x.field)
	}
	for _, x := range []any{nil, "2026-2-1", "hôm nay", k.ngay(t, 1)} {
		canMa(t, k.goi(t, "POST", viec+"/completions", k.chu, map[string]any{"done_date": x}), 400, "invalid_request", "done_date")
	}
	canMa(t, k.goi(t, "POST", "/recurring-tasks/0/hiding", k.chu, nil), 400, "invalid_request", "recurring_task_id")
	canMa(t, k.goi(t, "POST", viec+"/completions/x/voiding", k.chu, nil), 400, "invalid_request", "completion_id")
	for _, x := range []struct {
		method, path string
		than         any
	}{{"GET", "/recurring-tasks", nil}, {"POST", "/recurring-tasks", tot}, {"PUT", viec, tot}, {"POST", viec + "/hiding", nil},
		{"POST", viec + "/completions", map[string]any{"done_date": k.ngay(t, 0)}}, {"POST", viec + "/completions/1/voiding", nil}} {
		canMa(t, k.goi(t, x.method, x.path, k.nv, x.than), 403, "owner_only", "")
		canMa(t, k.goi(t, x.method, x.path, 0, x.than), 401, "unauthenticated", "")
	}
}
