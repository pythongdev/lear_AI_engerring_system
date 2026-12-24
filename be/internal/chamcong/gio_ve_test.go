// Cửa ghi giờ thực về (TQ3-19, ADR-182 điểm 2, I-027). Claude viết TRƯỚC code.
//
// PUT /attendance-days/{attendance_day_id}/left-at { left_at: RFC 3339 | null, reason } ⇒ 200 AttendanceDay (chamcong/ghi_gio_ve,
// lớp chu_quan). Ghi lần đầu không cần lý do; sửa hay bỏ giờ đã ghi cần reason, thiếu ⇒ 400 field reason; đặt đúng giờ đang có
// thì không ghi. Giờ về phải sau giờ đến, thuộc work_date theo giờ quán, không sau đồng hồ quán ⇒ sai: 400 field left_at.
package chamcong_test

import (
	"fmt"
	"testing"
	"time"
)

// Ngày thử ở tháng 10: các test NV-05 cùng gói dùng chung database và đếm ô tháng 11, tháng 12.
func TestI027_TQ319_GhiSuaBoGioVe(t *testing.T) {
	env, owner, chu, worker, worker2, loc := nv05Setup(t)
	gio := func(ngay, h, m int) string { return time.Date(2191, 10, ngay, h, m, 0, 0, loc).Format(time.RFC3339) }
	w := nv05Tick(env, chu, worker, "2191-10-16", gio(16, 5, 30))
	if w.Code != 201 {
		t.Fatalf("tick: %d %s", w.Code, w.Body.String())
	}
	o := nv05Shape(t, w.Body.Bytes())
	if o.LeftAt != nil {
		t.Fatalf("ô vừa tick chưa có giờ về: %s", w.Body.String())
	}
	path := fmt.Sprintf("/attendance-days/%d/left-at", o.ID)
	vet := func(reason string) (n int) {
		t.Helper()
		if err := owner.QueryRow(env.ctx, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='attendance_day' AND target_row=$1 AND person_id=$2 AND reason=$3`, o.ID, chu, reason).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return
	}

	env.failure(env.call(0, "PUT", path, `{"left_at":"`+gio(16, 11, 0)+`"}`), 401, "unauthenticated", "")
	env.failure(env.call(worker, "PUT", path, `{"left_at":"`+gio(16, 11, 0)+`"}`), 403, "owner_only", "")
	for _, c := range []struct{ path, body, field string }{
		{"/attendance-days/0/left-at", `{"left_at":null}`, "attendance_day_id"},
		{path, `{}`, "left_at"},
		{path, `{"left_at":"11:00"}`, "left_at"},
		{path, `{"left_at":null,"reason":5}`, "reason"},
	} {
		env.failure(env.call(0, "PUT", c.path, c.body), 400, "invalid_request", c.field)
	}
	// Trước hay bằng giờ đến, sang ngày khác theo giờ quán.
	for _, g := range []string{gio(16, 5, 30), gio(16, 5, 0), gio(17, 0, 30)} {
		env.failure(env.call(chu, "PUT", path, `{"left_at":"`+g+`"}`), 400, "invalid_request", "left_at")
	}

	ghi := func(body string, muon *time.Time) {
		t.Helper()
		w := env.call(chu, "PUT", path, body)
		if w.Code != 200 {
			t.Fatalf("%s: %d %s", body, w.Code, w.Body.String())
		}
		d := nv05Shape(t, w.Body.Bytes())
		if (d.LeftAt == nil) != (muon == nil) || (muon != nil && !d.LeftAt.Equal(*muon)) || d.ArrivedAt == nil {
			t.Fatalf("%s trả giờ về sai: %s", body, w.Body.String())
		}
	}
	bay := time.Date(2191, 10, 16, 11, 0, 0, 0, loc)
	tam := time.Date(2191, 10, 16, 11, 20, 0, 0, loc)
	ghi(`{"left_at":"`+bay.Format(time.RFC3339)+`"}`, &bay)
	if vet("chamcong/ghi_gio_ve") != 1 {
		t.Fatal("ghi lần đầu phải để lại vết mang mã cửa")
	}
	ghi(`{"left_at":"`+bay.UTC().Format(time.RFC3339)+`"}`, &bay)
	if vet("chamcong/ghi_gio_ve") != 1 {
		t.Fatal("đặt đúng giờ đang có không được ghi lại")
	}
	env.failure(env.call(chu, "PUT", path, `{"left_at":"`+gio(16, 11, 20)+`"}`), 400, "invalid_request", "reason")
	env.failure(env.call(chu, "PUT", path, `{"left_at":null,"reason":"  "}`), 400, "invalid_request", "reason")
	ghi(`{"left_at":"`+gio(16, 11, 20)+`","reason":" ở lại dọn "}`, &tam)
	ghi(`{"left_at":null,"reason":"ghi nhầm người"}`, nil)
	if vet("ở lại dọn") != 1 || vet("ghi nhầm người") != 1 {
		t.Fatal("sửa và bỏ giờ về phải để lại vết mang lý do")
	}
	ghi(`{"left_at":null}`, nil) // bỏ lần nữa: không đổi gì nên không đòi lý do

	// Ô không có giờ đến vẫn ghi được giờ về; ô đã huỷ thì không; ô không có thì 404.
	w = nv05Tick(env, chu, worker2, "2191-10-16", "")
	hai := nv05Shape(t, w.Body.Bytes())
	haiPath := fmt.Sprintf("/attendance-days/%d/left-at", hai.ID)
	if w = env.call(chu, "PUT", haiPath, `{"left_at":"`+gio(16, 11, 0)+`"}`); w.Code != 200 {
		t.Fatalf("ô không giờ đến: %d %s", w.Code, w.Body.String())
	}
	if w = env.call(chu, "POST", fmt.Sprintf("/attendance-days/%d/cancellation", hai.ID), `{"cancel_note":"nhầm"}`); w.Code != 200 || nv05Shape(t, w.Body.Bytes()).LeftAt == nil {
		t.Fatalf("ô huỷ giữ giờ về đã ghi: %d %s", w.Code, w.Body.String())
	}
	env.failure(env.call(chu, "PUT", haiPath, `{"left_at":null,"reason":"x"}`), 409, "attendance_day_not_live", "")
	env.failure(env.call(chu, "PUT", "/attendance-days/9000000000000/left-at", `{"left_at":null}`), 404, "attendance_day_not_found", "")
	if ds := nv05Read(env, chu, "from=2191-10-16&to=2191-10-16"); len(ds) != 2 || ds[1].LeftAt == nil {
		t.Fatalf("danh sách mang giờ về: %+v", ds)
	}
}

// Đồng hồ quán của nv05Setup đứng ở 09:30 ngày 17: ô của chính ngày ấy, 09:31 là tương lai, 09:30 thì được.
func TestQC14_TQ319_GioVeKhongOTuongLai(t *testing.T) {
	env, _, chu, worker, _, loc := nv05Setup(t)
	w := nv05Tick(env, chu, worker, "2191-12-17", "")
	if w.Code != 201 {
		t.Fatalf("tick: %d %s", w.Code, w.Body.String())
	}
	path := fmt.Sprintf("/attendance-days/%d/left-at", nv05Shape(t, w.Body.Bytes()).ID)
	gio := func(phut int) string {
		return `{"left_at":"` + time.Date(2191, 12, 17, 9, phut, 0, 0, loc).Format(time.RFC3339) + `"}`
	}
	env.failure(env.call(chu, "PUT", path, gio(31)), 400, "invalid_request", "left_at")
	if w = env.call(chu, "PUT", path, gio(30)); w.Code != 200 {
		t.Fatalf("giờ về đúng bằng đồng hồ quán: %d %s", w.Code, w.Body.String())
	}
}
