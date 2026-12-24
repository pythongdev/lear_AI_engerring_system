package chamcong_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/chamcong"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

// Hình một ô công trong phản hồi (ADR-150 điểm 5; left_at từ TQ3-19): đúng 13 trường, ô đã huỷ vẫn đọc được.
var nv05Keys = []string{"attendance_day_id", "worker_person_id", "worker_name", "work_date", "arrived_at", "left_at", "person_id",
	"person_name", "created_at", "cancelled_at", "cancelled_by_person_id", "cancelled_by_name", "cancel_note"}

type nv05Day struct {
	ID              int64      `json:"attendance_day_id"`
	Worker          int64      `json:"worker_person_id"`
	WorkerName      string     `json:"worker_name"`
	WorkDate        string     `json:"work_date"`
	ArrivedAt       *time.Time `json:"arrived_at"`
	LeftAt          *time.Time `json:"left_at"`
	Person          int64      `json:"person_id"`
	PersonName      string     `json:"person_name"`
	CreatedAt       time.Time  `json:"created_at"`
	CancelledAt     *time.Time `json:"cancelled_at"`
	CancelledBy     *int64     `json:"cancelled_by_person_id"`
	CancelledByName *string    `json:"cancelled_by_name"`
	CancelNote      *string    `json:"cancel_note"`
}

func nv05Shape(t *testing.T, raw []byte) nv05Day {
	t.Helper()
	var m map[string]json.RawMessage
	if err := json.Unmarshal(raw, &m); err != nil {
		t.Fatalf("%v: %s", err, raw)
	}
	if len(m) != len(nv05Keys) {
		t.Fatalf("cần đúng %d trường %v: %s", len(nv05Keys), nv05Keys, raw)
	}
	for _, k := range nv05Keys {
		if _, ok := m[k]; !ok {
			t.Fatalf("thiếu %s: %s", k, raw)
		}
	}
	var d nv05Day
	if err := json.Unmarshal(raw, &d); err != nil {
		t.Fatal(err)
	}
	return d
}

type nv05Env struct {
	t        *testing.T
	ctx      context.Context
	r        *gin.Engine
	sessions map[int64]string
}

func (e nv05Env) call(person int64, method, path, body string) *httptest.ResponseRecorder {
	e.t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body)).WithContext(e.ctx)
	if person != 0 {
		req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: e.sessions[person]})
	}
	w := httptest.NewRecorder()
	e.r.ServeHTTP(w, req)
	return w
}

func (e nv05Env) failure(w *httptest.ResponseRecorder, status int, code, field string) {
	e.t.Helper()
	var out struct{ Code, Field string }
	if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
		e.t.Fatalf("%d %s: %v", w.Code, w.Body.String(), err)
	}
	if w.Code != status || out.Code != code || out.Field != field {
		e.t.Fatalf("muốn %d %s field=%q, nhận %d %s", status, code, field, w.Code, w.Body.String())
	}
}

// nv05Setup dựng chủ quán, hai người làm, đồng hồ quán cố định 2191-12-17 09:30 giờ quán.
func nv05Setup(t *testing.T) (env nv05Env, owner *pgx.Conn, chu, worker, worker2 int64, loc *time.Location) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	t.Cleanup(cancel)
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	owner, err = pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { owner.Close(context.Background()) })
	for _, p := range []struct {
		id    *int64
		name  string
		owner bool
	}{{&chu, "test-nv05-chu", true}, {&worker, "test-nv05-a", false}, {&worker2, "test-nv05-b", false}} {
		if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ($1,$2) RETURNING id`, p.name, p.owner).Scan(p.id); err != nil {
			t.Fatal(err)
		}
	}
	loc, err = time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	oldClock := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = oldClock })
	moc := time.Date(2191, 12, 17, 9, 30, 0, 0, loc).UTC()
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	chamcong.Routes(r, chamcong.NewService(pool))
	env = nv05Env{t: t, ctx: ctx, r: r, sessions: map[int64]string{
		chu: testhelper.Session(t, chu), worker: testhelper.Session(t, worker), worker2: testhelper.Session(t, worker2)}}
	return env, owner, chu, worker, worker2, loc
}

func nv05Tick(env nv05Env, chu, worker int64, date, arrived string) *httptest.ResponseRecorder {
	env.t.Helper()
	body := `{"worker_person_id":` + strconv.FormatInt(worker, 10) + `,"work_date":"` + date + `"`
	if arrived != "" {
		body += `,"arrived_at":"` + arrived + `"`
	}
	return env.call(chu, "POST", "/attendance-days", body+"}")
}

func nv05Read(env nv05Env, chu int64, query string) []nv05Day {
	env.t.Helper()
	w := env.call(chu, "GET", "/attendance-days?"+query, "")
	if w.Code != 200 {
		env.t.Fatalf("đọc %s: %d %s", query, w.Code, w.Body.String())
	}
	var top map[string]json.RawMessage
	if err := json.Unmarshal(w.Body.Bytes(), &top); err != nil {
		env.t.Fatal(err)
	}
	raw, ok := top["attendance_days"]
	if !ok || len(top) != 1 {
		env.t.Fatalf("cần đúng một trường attendance_days: %s", w.Body.String())
	}
	var items []json.RawMessage
	if err := json.Unmarshal(raw, &items); err != nil || items == nil {
		env.t.Fatalf("attendance_days phải là mảng, rỗng là []: %s", raw)
	}
	out := make([]nv05Day, 0, len(items))
	for _, it := range items {
		out = append(out, nv05Shape(env.t, it))
	}
	return out
}

// Quyền: mọi cửa chấm công, kể cả đọc, lớp chủ quán (ADR-150 điểm 9); người đang đứng quầy cũng không qua.
func TestQC14_NV05_ChamCongChiChuQuan(t *testing.T) {
	env, owner, chu, worker, _, _ := nv05Setup(t)
	ctx := env.ctx
	paths := []struct{ method, path, body string }{
		{"GET", "/attendance-days?from=2191-12-16&to=2191-12-16", ""},
		{"POST", "/attendance-days", `{"worker_person_id":` + strconv.FormatInt(worker, 10) + `,"work_date":"2191-12-16"}`},
		{"POST", "/attendance-days/1/cancellation", `{"cancel_note":"x"}`},
	}
	for _, p := range paths {
		env.failure(env.call(0, p.method, p.path, p.body), 401, "unauthenticated", "")
		env.failure(env.call(worker, p.method, p.path, p.body), 403, "owner_only", "")
	}
	var duty int64
	err := pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('shop.actor_person_id',$1,true),set_config('shop.revision_reason','test-nv05-duty',true)`, strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		if _, e := tx.Exec(ctx, `UPDATE shop.counter_duty SET ended_at=greatest(now(),started_at+interval '1 second') WHERE ended_at IS NULL`); e != nil {
			return e
		}
		return tx.QueryRow(ctx, `INSERT INTO shop.counter_duty(person_id,started_at) VALUES($1,now()) RETURNING id`, worker).Scan(&duty)
	})
	if err != nil {
		t.Fatal(err)
	}
	defer func() {
		e := pgx.BeginFunc(context.Background(), owner, func(tx pgx.Tx) error {
			if _, e := tx.Exec(context.Background(), `SELECT set_config('shop.actor_person_id',$1,true),set_config('shop.revision_reason','test-nv05-close-duty',true)`, strconv.FormatInt(chu, 10)); e != nil {
				return e
			}
			_, e := tx.Exec(context.Background(), `UPDATE shop.counter_duty SET ended_at=greatest(now(),started_at+interval '1 second') WHERE id=$1`, duty)
			return e
		})
		if e != nil {
			t.Error(e)
		}
	}()
	for _, p := range paths {
		env.failure(env.call(worker, p.method, p.path, p.body), 403, "owner_only", "")
	}
	// Hình sai trả 400 trước quyền, với mọi người gọi.
	for _, person := range []int64{0, worker, chu} {
		env.failure(env.call(person, "GET", "/attendance-days?from=2191-12-16", ""), 400, "invalid_request", "to")
	}
	var n int
	if err = owner.QueryRow(ctx, `SELECT count(*) FROM shop.attendance_day WHERE worker_person_id=$1`, worker).Scan(&n); err != nil || n != 0 {
		t.Fatalf("lời từ chối quyền không được ghi ô: %d %v", n, err)
	}
}

// I-027: một người một ngày nhiều nhất một ô còn hiệu lực; ô tick nhầm được huỷ chứ không mất, rồi tick lại được.
func TestI027_NV05_TickHuyTickLaiVaDoc(t *testing.T) {
	env, owner, chu, worker, worker2, loc := nv05Setup(t)
	// Tick kèm giờ đến (giờ quán) — người tick là chủ quán.
	arrived := time.Date(2191, 12, 16, 7, 5, 0, 0, loc)
	w := nv05Tick(env, chu, worker, "2191-12-16", arrived.Format(time.RFC3339))
	if w.Code != 201 {
		t.Fatalf("tick: %d %s", w.Code, w.Body.String())
	}
	first := nv05Shape(t, w.Body.Bytes())
	if first.ID <= 0 || first.Worker != worker || first.WorkerName != "test-nv05-a" || first.WorkDate != "2191-12-16" ||
		first.ArrivedAt == nil || !first.ArrivedAt.Equal(arrived) || first.Person != chu || first.PersonName != "test-nv05-chu" ||
		first.CancelledAt != nil || first.CancelledBy != nil || first.CancelledByName != nil || first.CancelNote != nil {
		t.Fatalf("ô vừa tick: %s", w.Body.String())
	}
	// Tick lần hai cùng người cùng ngày: mã công khai, không 500.
	env.failure(nv05Tick(env, chu, worker, "2191-12-16", ""), 409, "attendance_day_already_ticked", "")
	// Không giờ đến (bỏ trường hoặc null) vẫn có công.
	w = nv05Tick(env, chu, worker2, "2191-12-16", "")
	if w.Code != 201 || nv05Shape(t, w.Body.Bytes()).ArrivedAt != nil {
		t.Fatalf("tick không giờ: %d %s", w.Code, w.Body.String())
	}
	w = env.call(chu, "POST", "/attendance-days", `{"worker_person_id":`+strconv.FormatInt(worker2, 10)+`,"work_date":"2191-12-15","arrived_at":null}`)
	if w.Code != 201 || nv05Shape(t, w.Body.Bytes()).ArrivedAt != nil {
		t.Fatalf("tick arrived_at null: %d %s", w.Code, w.Body.String())
	}
	// Huỷ: ghi chú bắt buộc; người huỷ là chủ quán; ô đã huỷ không huỷ lại được.
	cancel := "/attendance-days/" + strconv.FormatInt(first.ID, 10) + "/cancellation"
	w = env.call(chu, "POST", cancel, `{"cancel_note":"ghi sai giờ"}`)
	if w.Code != 200 {
		t.Fatalf("huỷ: %d %s", w.Code, w.Body.String())
	}
	gone := nv05Shape(t, w.Body.Bytes())
	if gone.ID != first.ID || gone.CancelledAt == nil || gone.CancelledBy == nil || *gone.CancelledBy != chu ||
		gone.CancelledByName == nil || *gone.CancelledByName != "test-nv05-chu" || gone.CancelNote == nil || *gone.CancelNote != "ghi sai giờ" {
		t.Fatalf("ô đã huỷ: %s", w.Body.String())
	}
	env.failure(env.call(chu, "POST", cancel, `{"cancel_note":"lần hai"}`), 409, "attendance_day_not_live", "")
	env.failure(env.call(chu, "POST", "/attendance-days/9000000000000/cancellation", `{"cancel_note":"x"}`), 404, "attendance_day_not_found", "")
	// Sửa giờ = huỷ rồi tick lại (ADR-150 điểm 1).
	again := time.Date(2191, 12, 16, 6, 50, 0, 0, loc)
	w = nv05Tick(env, chu, worker, "2191-12-16", again.UTC().Format(time.RFC3339))
	if w.Code != 201 {
		t.Fatalf("tick lại sau huỷ: %d %s", w.Code, w.Body.String())
	}
	second := nv05Shape(t, w.Body.Bytes())
	if second.ID == first.ID || second.ArrivedAt == nil || !second.ArrivedAt.Equal(again) {
		t.Fatalf("ô tick lại: %s", w.Body.String())
	}
	// Đọc: gồm ô đã huỷ, xếp theo ngày rồi mã ô; lọc theo người; khoảng rỗng trả [].
	all := nv05Read(env, chu, "from=2191-12-15&to=2191-12-16")
	if len(all) != 4 || all[0].WorkDate != "2191-12-15" || all[1].ID != first.ID || all[1].CancelledAt == nil ||
		all[1].ID >= all[2].ID || all[2].ID >= all[3].ID {
		t.Fatalf("đọc khoảng: %+v", all)
	}
	mine := nv05Read(env, chu, "from=2191-12-16&to=2191-12-16&worker_person_id="+strconv.FormatInt(worker, 10))
	if len(mine) != 2 || mine[0].ID != first.ID || mine[1].ID != second.ID {
		t.Fatalf("đọc theo người: %+v", mine)
	}
	if got := nv05Read(env, chu, "from=2191-11-01&to=2191-11-30"); len(got) != 0 {
		t.Fatalf("khoảng rỗng: %+v", got)
	}
	// Trần 62 ngày tính cả hai đầu: đúng 62 thì đọc được.
	nv05Read(env, chu, "from=2191-10-16&to=2191-12-16")
	var live int
	if err := owner.QueryRow(env.ctx, `SELECT count(*) FROM shop.attendance_day WHERE worker_person_id=$1 AND work_date='2191-12-16' AND cancelled_at IS NULL`, worker).Scan(&live); err != nil || live != 1 {
		t.Fatalf("một ô sống: %d %v", live, err)
	}
}

// ADR-150 điểm 1: giờ đến phải rơi vào work_date theo giờ quán và không ở tương lai (đồng hồ quán); điểm 5: người là chủ quán bị từ chối.
func TestQC14_NV05_GioDenVaNguoiDuocTick(t *testing.T) {
	env, owner, chu, worker, _, loc := nv05Setup(t)
	for _, c := range []struct{ date, arrived string }{
		// 01:00 ngày 17 giờ quán = 18:00Z ngày 16: ngày UTC trùng work_date nhưng ngày quán thì không.
		{"2191-12-16", time.Date(2191, 12, 17, 1, 0, 0, 0, loc).UTC().Format(time.RFC3339)},
		{"2191-12-16", time.Date(2191, 12, 15, 23, 59, 0, 0, loc).Format(time.RFC3339)},
		// Đồng hồ quán đang 09:30 ngày 17: 09:31 là tương lai.
		{"2191-12-17", time.Date(2191, 12, 17, 9, 31, 0, 0, loc).Format(time.RFC3339)},
	} {
		env.failure(nv05Tick(env, chu, worker, c.date, c.arrived), 400, "invalid_request", "arrived_at")
	}
	w := nv05Tick(env, chu, worker, "2191-12-17", time.Date(2191, 12, 17, 9, 30, 0, 0, loc).Format(time.RFC3339))
	if w.Code != 201 {
		t.Fatalf("giờ đến đúng bằng đồng hồ quán: %d %s", w.Code, w.Body.String())
	}
	env.failure(nv05Tick(env, chu, chu, "2191-12-16", ""), 400, "invalid_request", "worker_person_id")
	env.failure(nv05Tick(env, chu, 9000000000000, "2191-12-16", ""), 404, "person_not_found", "")
	var n int
	if err := owner.QueryRow(env.ctx, `SELECT count(*) FROM shop.attendance_day WHERE worker_person_id IN ($1,$2)`, worker, chu).Scan(&n); err != nil || n != 1 {
		t.Fatalf("chỉ một ô được ghi: %d %v", n, err)
	}
}

// I-039: ngày đã có báo nghỉ còn hiệu lực thì không tick được; mã công khai thay cho tên ràng buộc unreviewed.
func TestI039_NV05_NgayDaBaoNghiKhongTickDuoc(t *testing.T) {
	env, owner, chu, worker, _, _ := nv05Setup(t)
	if _, err := owner.Exec(env.ctx, `INSERT INTO shop.leave_notice(person_id,leave_date,submission_code) VALUES ($1,'2191-12-16','test-nv05-nghi')`, worker); err != nil {
		t.Fatal(err)
	}
	env.failure(nv05Tick(env, chu, worker, "2191-12-16", ""), 409, "attendance_day_on_leave", "")
	var n int
	if err := owner.QueryRow(env.ctx, `SELECT count(*) FROM shop.attendance_day WHERE worker_person_id=$1`, worker).Scan(&n); err != nil || n != 0 {
		t.Fatalf("không ô nào được ghi: %d %v", n, err)
	}
}
