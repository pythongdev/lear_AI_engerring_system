package nhanvien_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/ket"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/nhanvien"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

// Dựng chung cho test NV-06…NV-08 (Claude viết trước, Codex không sửa).

type nvEnv struct {
	t        *testing.T
	ctx      context.Context
	r        *gin.Engine
	owner    *pgx.Conn
	chu      int64
	worker   int64
	worker2  int64
	sessions map[int64]string
}

// nvSetup dựng một chủ quán, hai người làm, đồng hồ quán cố định 2191-12-17 09:30 giờ quán.
func nvSetup(t *testing.T, tag string) nvEnv {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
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
	e := nvEnv{t: t, ctx: ctx, owner: owner}
	for _, p := range []struct {
		id      *int64
		name    string
		isOwner bool
	}{{&e.chu, "test-" + tag + "-chu", true}, {&e.worker, "test-" + tag + "-a", false}, {&e.worker2, "test-" + tag + "-b", false}} {
		if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ($1,$2) RETURNING id`, p.name, p.isOwner).Scan(p.id); err != nil {
			t.Fatal(err)
		}
	}
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	oldClock := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = oldClock })
	moc := time.Date(2191, 12, 17, 9, 30, 0, 0, loc).UTC()
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	e.r = gin.New()
	e.r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	nhanvien.Routes(e.r, nhanvien.NewService(pool))
	ket.Routes(e.r, ket.NewService(pool)) // T-563: két của ngày trả thưởng
	e.sessions = map[int64]string{e.chu: testhelper.Session(t, e.chu), e.worker: testhelper.Session(t, e.worker), e.worker2: testhelper.Session(t, e.worker2)}
	return e
}

// asOwner chạy SQL dựng dữ liệu bằng vai chủ database, người của giao dịch là chủ quán.
func (e nvEnv) asOwner(sql string, args ...any) {
	e.t.Helper()
	err := pgx.BeginFunc(e.ctx, e.owner, func(tx pgx.Tx) error {
		if _, err := tx.Exec(e.ctx, `SELECT set_config('search_path','shop,public',true),set_config('shop.actor_person_id',$1,true)`, strconv.FormatInt(e.chu, 10)); err != nil {
			return err
		}
		_, err := tx.Exec(e.ctx, sql, args...)
		return err
	})
	if err != nil {
		e.t.Fatal(err)
	}
}

func (e nvEnv) call(person int64, method, path, body string) *httptest.ResponseRecorder {
	e.t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body)).WithContext(e.ctx)
	if person != 0 {
		req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: e.sessions[person]})
	}
	w := httptest.NewRecorder()
	e.r.ServeHTTP(w, req)
	return w
}

func nvFailure(t *testing.T, w *httptest.ResponseRecorder, status int, code, field string) {
	t.Helper()
	var out struct{ Code, Field string }
	if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
		t.Fatalf("%d %s: %v", w.Code, w.Body.String(), err)
	}
	if w.Code != status || out.Code != code || out.Field != field {
		t.Fatalf("muốn %d %s field=%q, nhận %d %s", status, code, field, w.Code, w.Body.String())
	}
}

// nvObject đọc một object JSON có đúng các khoá đã nêu.
func nvObject(t *testing.T, raw []byte, keys ...string) map[string]json.RawMessage {
	t.Helper()
	var out map[string]json.RawMessage
	if err := json.Unmarshal(raw, &out); err != nil {
		t.Fatalf("%v: %s", err, raw)
	}
	if len(out) != len(keys) {
		t.Fatalf("cần đúng các trường %v: %s", keys, raw)
	}
	for _, k := range keys {
		if _, ok := out[k]; !ok {
			t.Fatalf("thiếu %s: %s", k, raw)
		}
	}
	return out
}

// nvArray đọc một mảng JSON; mảng rỗng phải là [] chứ không null.
func nvArray(t *testing.T, raw json.RawMessage) []json.RawMessage {
	t.Helper()
	var out []json.RawMessage
	if err := json.Unmarshal(raw, &out); err != nil || out == nil {
		t.Fatalf("phải là mảng, rỗng là []: %s", raw)
	}
	return out
}

// nvShapeBeforeAuth: pool nil — mọi lời từ chối hình xảy ra trước quyền và database.
func nvShapeBeforeAuth(t *testing.T, cases []struct{ method, path, body, field string }) {
	t.Helper()
	r := gin.New()
	nhanvien.Routes(r, nhanvien.NewService(nil))
	for _, c := range cases {
		t.Run(c.method+c.path+c.body, func(t *testing.T) {
			w := httptest.NewRecorder()
			r.ServeHTTP(w, httptest.NewRequest(c.method, c.path, strings.NewReader(c.body)))
			nvFailure(t, w, 400, "invalid_request", c.field)
		})
	}
}
