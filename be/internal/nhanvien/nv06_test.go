package nhanvien_test

import (
	"encoding/json"
	"strconv"
	"testing"
)

// NV-06 (ADR-150 điểm 2, 6, 9).
func TestQC14_NV06_HinhNgayBatDauTruocQuyenVaDatabase(t *testing.T) {
	nvShapeBeforeAuth(t, []struct{ method, path, body, field string }{
		{"PUT", "/people/0/start-date", `{"start_date":null}`, "person_id"},
		{"PUT", "/people/x/start-date", `{"start_date":null}`, "person_id"},
		// Trường bắt buộc có mặt; null là "chưa nhập", bỏ trường không phải null.
		{"PUT", "/people/1/start-date", `{}`, "start_date"},
		{"PUT", "/people/1/start-date", `{"start_date":""}`, "start_date"},
		{"PUT", "/people/1/start-date", `{"start_date":"2191-13-01"}`, "start_date"},
		{"PUT", "/people/1/start-date", `{"start_date":"17/12/2191"}`, "start_date"},
		{"PUT", "/people/1/start-date", `{"start_date":"2191-12-17T00:00:00Z"}`, "start_date"},
		{"PUT", "/people/1/start-date", `{"start_date":20191217}`, "start_date"},
	})
}

type nv06Profile struct {
	Person    int64   `json:"person_id"`
	Name      string  `json:"display_name"`
	StartDate *string `json:"start_date"`
}

func nv06Read(e nvEnv) map[int64]nv06Profile {
	e.t.Helper()
	w := e.call(e.chu, "GET", "/staff-profiles", "")
	if w.Code != 200 {
		e.t.Fatalf("đọc hồ sơ: %d %s", w.Code, w.Body.String())
	}
	top := nvObject(e.t, w.Body.Bytes(), "staff_profiles")
	out := map[int64]nv06Profile{}
	for _, raw := range nvArray(e.t, top["staff_profiles"]) {
		nvObject(e.t, raw, "person_id", "display_name", "start_date")
		var p nv06Profile
		if err := json.Unmarshal(raw, &p); err != nil {
			e.t.Fatal(err)
		}
		out[p.Person] = p
	}
	return out
}

func TestQC14_NV06_NgayBatDauChiChuQuanVaCoVet(t *testing.T) {
	e := nvSetup(t, "nv06")
	put := func(person int64, target int64, body string) []byte {
		t.Helper()
		w := e.call(person, "PUT", "/people/"+strconv.FormatInt(target, 10)+"/start-date", body)
		if w.Code != 200 {
			t.Fatalf("sửa ngày bắt đầu %s: %d %s", body, w.Code, w.Body.String())
		}
		return w.Body.Bytes()
	}
	paths := []struct{ method, path, body string }{
		{"GET", "/staff-profiles", ""},
		{"PUT", "/people/" + strconv.FormatInt(e.worker, 10) + "/start-date", `{"start_date":"2191-12-01"}`},
	}
	for _, p := range paths {
		nvFailure(t, e.call(0, p.method, p.path, p.body), 401, "unauthenticated", "")
		nvFailure(t, e.call(e.worker, p.method, p.path, p.body), 403, "owner_only", "")
	}
	// Hình sai trả 400 trước quyền, với mọi người gọi.
	for _, person := range []int64{0, e.worker, e.chu} {
		nvFailure(t, e.call(person, "PUT", "/people/"+strconv.FormatInt(e.worker, 10)+"/start-date", `{}`), 400, "invalid_request", "start_date")
	}
	// Đọc: chỉ người không phải chủ quán; chưa nhập là null, không thay bằng created_at.
	got := nv06Read(e)
	if _, ok := got[e.chu]; ok {
		t.Fatalf("chủ quán không có trong hồ sơ nhân viên: %+v", got[e.chu])
	}
	if p, ok := got[e.worker]; !ok || p.Name != "test-nv06-a" || p.StartDate != nil {
		t.Fatalf("hồ sơ người mới: %+v", p)
	}
	// Ngày hôm nay của quán được; ngày mai bị từ chối (đồng hồ quán, không đồng hồ máy).
	p := nvObject(t, put(e.chu, e.worker, `{"start_date":"2191-12-17"}`), "person_id", "display_name", "start_date")
	if string(p["person_id"]) != strconv.FormatInt(e.worker, 10) || string(p["start_date"]) != `"2191-12-17"` {
		t.Fatalf("phản hồi sửa: %s", p)
	}
	nvFailure(t, e.call(e.chu, "PUT", "/people/"+strconv.FormatInt(e.worker, 10)+"/start-date", `{"start_date":"2191-12-18"}`), 400, "invalid_request", "start_date")
	put(e.chu, e.worker, `{"start_date":"2025-10-24"}`)
	if s := nv06Read(e)[e.worker].StartDate; s == nil || *s != "2025-10-24" {
		t.Fatalf("đọc lại ngày bắt đầu: %v", s)
	}
	if s := nv06Read(e)[e.worker2].StartDate; s != nil {
		t.Fatalf("người khác không đổi: %v", *s)
	}
	// Chủ quán không phải đối tượng của cửa này; người không có trả mã công khai.
	nvFailure(t, e.call(e.chu, "PUT", "/people/"+strconv.FormatInt(e.chu, 10)+"/start-date", `{"start_date":"2191-12-01"}`), 400, "invalid_request", "person_id")
	nvFailure(t, e.call(e.chu, "PUT", "/people/9000000000000/start-date", `{"start_date":"2191-12-01"}`), 404, "person_not_found", "")
	// Xoá về chưa nhập.
	put(e.chu, e.worker, `{"start_date":null}`)
	if s := nv06Read(e)[e.worker].StartDate; s != nil {
		t.Fatalf("null phải đọc lại null: %v", *s)
	}
	// Vết QD-52: mỗi lần sửa thành công một dòng record_revision, người sửa là chủ quán, có lý do.
	var n, byOwner int
	var last *string
	err := e.owner.QueryRow(e.ctx, `
SELECT count(*), count(*) FILTER (WHERE person_id=$2 AND btrim(reason)<>''),
       (array_agg(after_image->>'start_date' ORDER BY id DESC))[1]
FROM shop.record_revision WHERE target_table_code='person' AND target_row=$1`, e.worker, e.chu).Scan(&n, &byOwner, &last)
	if err != nil || n != 3 || byOwner != 3 || last != nil {
		t.Fatalf("vết sửa ngày bắt đầu: n=%d chủ quán=%d cuối=%v err=%v", n, byOwner, last, err)
	}
}
