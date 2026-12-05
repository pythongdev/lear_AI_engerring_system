package nhanvien_test

import (
	"encoding/json"
	"strconv"
	"testing"
)

// NV-07 (ADR-150 điểm 3, 4, 7, 9): đánh giá theo kỳ và sổ ghi chú — mọi cửa, kể cả đọc, chỉ chủ quán.
func TestQC14_NV07_HinhDanhGiaGhiChuTruocQuyenVaDatabase(t *testing.T) {
	nvShapeBeforeAuth(t, []struct{ method, path, body, field string }{
		{"GET", "/staff-reviews", "", "worker_person_id"},
		{"GET", "/staff-reviews?worker_person_id=0", "", "worker_person_id"},
		{"GET", "/staff-reviews?worker_person_id=1&period_code=year", "", "period_code"},
		{"GET", "/staff-reviews?worker_person_id=1&include_hidden=TRUE", "", "include_hidden"},
		{"POST", "/staff-reviews", `{}`, "worker_person_id"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"year","period_start_date":"2191-12-15","rating_code":"good"}`, "period_code"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"day","rating_code":"good"}`, "period_start_date"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"day","period_start_date":"2191-02-30","rating_code":"good"}`, "period_start_date"},
		// 2191-12-16 là thứ Sáu: kỳ tuần phải bắt đầu thứ Hai; kỳ tháng phải bắt đầu mùng 1.
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"week","period_start_date":"2191-12-16","rating_code":"good"}`, "period_start_date"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"month","period_start_date":"2191-12-15","rating_code":"good"}`, "period_start_date"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"day","period_start_date":"2191-12-15","rating_code":"great"}`, "rating_code"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"day","period_start_date":"2191-12-15"}`, "rating_code"},
		{"POST", "/staff-reviews", `{"worker_person_id":1,"period_code":"day","period_start_date":"2191-12-15","rating_code":"ok","remark":"  "}`, "remark"},
		{"PUT", "/staff-reviews/0", `{"rating_code":"ok","remark":null}`, "staff_review_id"},
		{"PUT", "/staff-reviews/1", `{"remark":null}`, "rating_code"},
		{"PUT", "/staff-reviews/1", `{"rating_code":"ok","remark":""}`, "remark"},
		{"POST", "/staff-reviews/x/hiding", `{}`, "staff_review_id"},
		{"GET", "/staff-notes", "", "worker_person_id"},
		{"GET", "/staff-notes?worker_person_id=x", "", "worker_person_id"},
		{"GET", "/staff-notes?worker_person_id=1&include_hidden=1", "", "include_hidden"},
		{"POST", "/staff-notes", `{"body":"x"}`, "worker_person_id"},
		{"POST", "/staff-notes", `{"worker_person_id":1}`, "body"},
		{"POST", "/staff-notes", `{"worker_person_id":1,"body":" \n "}`, "body"},
		{"POST", "/staff-notes/0/hiding", `{}`, "staff_note_id"},
	})
}

var nv07ReviewKeys = []string{"staff_review_id", "worker_person_id", "period_code", "period_start_date", "rating_code", "remark",
	"person_id", "person_name", "created_at", "hidden_at", "hidden_by_person_id", "hidden_by_name"}

var nv07NoteKeys = []string{"staff_note_id", "worker_person_id", "body", "person_id", "person_name", "created_at", "hidden_at",
	"hidden_by_person_id", "hidden_by_name"}

type nv07Review struct {
	ID       int64   `json:"staff_review_id"`
	Period   string  `json:"period_code"`
	Start    string  `json:"period_start_date"`
	Rating   string  `json:"rating_code"`
	Remark   *string `json:"remark"`
	Person   int64   `json:"person_id"`
	HiddenAt *string `json:"hidden_at"`
	HiddenBy *int64  `json:"hidden_by_person_id"`
}

func nv07DecodeReview(t *testing.T, raw []byte) nv07Review {
	t.Helper()
	nvObject(t, raw, nv07ReviewKeys...)
	var r nv07Review
	if err := json.Unmarshal(raw, &r); err != nil {
		t.Fatal(err)
	}
	return r
}

func nv07Reviews(e nvEnv, query string) []nv07Review {
	e.t.Helper()
	w := e.call(e.chu, "GET", "/staff-reviews?"+query, "")
	if w.Code != 200 {
		e.t.Fatalf("đọc đánh giá %s: %d %s", query, w.Code, w.Body.String())
	}
	top := nvObject(e.t, w.Body.Bytes(), "staff_reviews")
	var out []nv07Review
	for _, raw := range nvArray(e.t, top["staff_reviews"]) {
		out = append(out, nv07DecodeReview(e.t, raw))
	}
	return out
}

func TestQC14_NV07_DanhGiaChiChuQuanMotKyMotDanhGia(t *testing.T) {
	e := nvSetup(t, "nv07r")
	w1 := strconv.FormatInt(e.worker, 10)
	create := func(body string) *nv07Review {
		t.Helper()
		w := e.call(e.chu, "POST", "/staff-reviews", body)
		if w.Code != 201 {
			return nil
		}
		r := nv07DecodeReview(t, w.Body.Bytes())
		return &r
	}
	review := func(period, start, rating, remark string) string {
		b := `{"worker_person_id":` + w1 + `,"period_code":"` + period + `","period_start_date":"` + start + `","rating_code":"` + rating + `"`
		if remark != "" {
			b += `,"remark":"` + remark + `"`
		}
		return b + "}"
	}
	// Quyền: vai trạm đọc đánh giá cũng bị từ chối.
	for _, p := range []struct{ method, path, body string }{
		{"GET", "/staff-reviews?worker_person_id=" + w1, ""},
		{"POST", "/staff-reviews", review("day", "2191-12-16", "good", "")},
		{"PUT", "/staff-reviews/1", `{"rating_code":"ok","remark":null}`},
		{"POST", "/staff-reviews/1/hiding", `{}`},
	} {
		nvFailure(t, e.call(0, p.method, p.path, p.body), 401, "unauthenticated", "")
		nvFailure(t, e.call(e.worker, p.method, p.path, p.body), 403, "owner_only", "")
	}
	for _, person := range []int64{0, e.worker, e.chu} {
		nvFailure(t, e.call(person, "POST", "/staff-reviews", review("week", "2191-12-16", "good", "")), 400, "invalid_request", "period_start_date")
	}
	// Ba loại kỳ độc lập: ngày 16/12 có đánh giá ngày lẫn đánh giá tuần (thứ Hai 12/12) và tháng.
	day := create(review("day", "2191-12-16", "good", "Chuẩn bị quầy đầy đủ"))
	week := create(review("week", "2191-12-12", "ok", ""))
	month := create(review("month", "2191-12-01", "needs_work", ""))
	if day == nil || week == nil || month == nil || day.Person != e.chu || day.Remark == nil || *day.Remark != "Chuẩn bị quầy đầy đủ" ||
		week.Remark != nil || day.HiddenAt != nil {
		t.Fatalf("ba đánh giá: %+v %+v %+v", day, week, month)
	}
	// Một đánh giá sống mỗi người mỗi kỳ.
	nvFailure(t, e.call(e.chu, "POST", "/staff-reviews", review("day", "2191-12-16", "ok", "")), 409, "staff_review_period_taken", "")
	nvFailure(t, e.call(e.chu, "POST", "/staff-reviews", `{"worker_person_id":`+strconv.FormatInt(e.chu, 10)+`,"period_code":"day","period_start_date":"2191-12-16","rating_code":"ok"}`), 400, "invalid_request", "worker_person_id")
	nvFailure(t, e.call(e.chu, "POST", "/staff-reviews", `{"worker_person_id":9000000000000,"period_code":"day","period_start_date":"2191-12-16","rating_code":"ok"}`), 404, "person_not_found", "")
	// Sửa tại chỗ có vết.
	path := "/staff-reviews/" + strconv.FormatInt(day.ID, 10)
	w := e.call(e.chu, "PUT", path, `{"rating_code":"ok","remark":null}`)
	if w.Code != 200 {
		t.Fatalf("sửa: %d %s", w.Code, w.Body.String())
	}
	if r := nv07DecodeReview(t, w.Body.Bytes()); r.ID != day.ID || r.Rating != "ok" || r.Remark != nil {
		t.Fatalf("sau sửa: %+v", r)
	}
	nvFailure(t, e.call(e.chu, "PUT", "/staff-reviews/9000000000000", `{"rating_code":"ok","remark":null}`), 404, "staff_review_not_found", "")
	// Đọc: mặc định chỉ dòng sống; lọc theo loại kỳ; xếp period_start_date giảm dần rồi mã giảm dần.
	all := nv07Reviews(e, "worker_person_id="+w1)
	if len(all) != 3 || all[0].ID != day.ID || all[1].ID != week.ID || all[2].ID != month.ID {
		t.Fatalf("đọc đánh giá: %+v", all)
	}
	if got := nv07Reviews(e, "worker_person_id="+w1+"&period_code=week"); len(got) != 1 || got[0].ID != week.ID {
		t.Fatalf("lọc kỳ tuần: %+v", got)
	}
	if got := nv07Reviews(e, "worker_person_id="+strconv.FormatInt(e.worker2, 10)); len(got) != 0 {
		t.Fatalf("người khác: %+v", got)
	}
	// Ẩn: biến khỏi danh sách mặc định, còn khi include_hidden=true; ẩn lần hai, sửa dòng đã ẩn đều bị từ chối;
	// kỳ ấy viết lại được một đánh giá mới.
	w = e.call(e.chu, "POST", path+"/hiding", `{}`)
	if w.Code != 200 {
		t.Fatalf("ẩn: %d %s", w.Code, w.Body.String())
	}
	if r := nv07DecodeReview(t, w.Body.Bytes()); r.HiddenAt == nil || r.HiddenBy == nil || *r.HiddenBy != e.chu {
		t.Fatalf("sau ẩn: %+v", r)
	}
	nvFailure(t, e.call(e.chu, "POST", path+"/hiding", `{}`), 409, "staff_review_hidden", "")
	nvFailure(t, e.call(e.chu, "PUT", path, `{"rating_code":"good","remark":null}`), 409, "staff_review_hidden", "")
	if got := nv07Reviews(e, "worker_person_id="+w1); len(got) != 2 {
		t.Fatalf("ẩn rồi vẫn trong danh sách mặc định: %+v", got)
	}
	if got := nv07Reviews(e, "worker_person_id="+w1+"&include_hidden=true"); len(got) != 3 {
		t.Fatalf("include_hidden=true: %+v", got)
	}
	if again := create(review("day", "2191-12-16", "good", "")); again == nil {
		t.Fatal("kỳ đã ẩn đánh giá phải viết lại được")
	}
	// Vết QD-52: lần sửa và lần ẩn mỗi lần một dòng, người sửa là chủ quán.
	var n int
	if err := e.owner.QueryRow(e.ctx, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='staff_review' AND target_row=$1 AND person_id=$2 AND btrim(reason)<>''`, day.ID, e.chu).Scan(&n); err != nil || n != 2 {
		t.Fatalf("vết đánh giá: %d %v", n, err)
	}
}

func TestQC14_NV07_GhiChuChiChuQuanThemVaAn(t *testing.T) {
	e := nvSetup(t, "nv07n")
	w1 := strconv.FormatInt(e.worker, 10)
	for _, p := range []struct{ method, path, body string }{
		{"GET", "/staff-notes?worker_person_id=" + w1, ""},
		{"POST", "/staff-notes", `{"worker_person_id":` + w1 + `,"body":"x"}`},
		{"POST", "/staff-notes/1/hiding", `{}`},
	} {
		nvFailure(t, e.call(0, p.method, p.path, p.body), 401, "unauthenticated", "")
		nvFailure(t, e.call(e.worker, p.method, p.path, p.body), 403, "owner_only", "")
	}
	var ids []int64
	for _, body := range []string{"Cần nhắc cách ghi đơn mang đi", "Đã trao đổi xong"} {
		w := e.call(e.chu, "POST", "/staff-notes", `{"worker_person_id":`+w1+`,"body":"`+body+`"}`)
		if w.Code != 201 {
			t.Fatalf("thêm ghi chú: %d %s", w.Code, w.Body.String())
		}
		m := nvObject(t, w.Body.Bytes(), nv07NoteKeys...)
		if string(m["body"]) != strconv.Quote(body) || string(m["person_id"]) != strconv.FormatInt(e.chu, 10) || string(m["hidden_at"]) != "null" {
			t.Fatalf("ghi chú vừa thêm: %s", w.Body.String())
		}
		var id int64
		if err := json.Unmarshal(m["staff_note_id"], &id); err != nil {
			t.Fatal(err)
		}
		ids = append(ids, id)
	}
	nvFailure(t, e.call(e.chu, "POST", "/staff-notes", `{"worker_person_id":`+strconv.FormatInt(e.chu, 10)+`,"body":"x"}`), 400, "invalid_request", "worker_person_id")
	nvFailure(t, e.call(e.chu, "POST", "/staff-notes", `{"worker_person_id":9000000000000,"body":"x"}`), 404, "person_not_found", "")
	read := func(query string) []int64 {
		t.Helper()
		w := e.call(e.chu, "GET", "/staff-notes?"+query, "")
		if w.Code != 200 {
			t.Fatalf("đọc ghi chú: %d %s", w.Code, w.Body.String())
		}
		var out []int64
		for _, raw := range nvArray(t, nvObject(t, w.Body.Bytes(), "staff_notes")["staff_notes"]) {
			m := nvObject(t, raw, nv07NoteKeys...)
			var id int64
			if err := json.Unmarshal(m["staff_note_id"], &id); err != nil {
				t.Fatal(err)
			}
			out = append(out, id)
		}
		return out
	}
	// Mới nhất trước.
	if got := read("worker_person_id=" + w1); len(got) != 2 || got[0] != ids[1] || got[1] != ids[0] {
		t.Fatalf("đọc ghi chú: %v (thêm %v)", got, ids)
	}
	hide := "/staff-notes/" + strconv.FormatInt(ids[0], 10) + "/hiding"
	if w := e.call(e.chu, "POST", hide, `{}`); w.Code != 200 {
		t.Fatalf("ẩn ghi chú: %d %s", w.Code, w.Body.String())
	}
	nvFailure(t, e.call(e.chu, "POST", hide, `{}`), 409, "staff_note_hidden", "")
	nvFailure(t, e.call(e.chu, "POST", "/staff-notes/9000000000000/hiding", `{}`), 404, "staff_note_not_found", "")
	if got := read("worker_person_id=" + w1); len(got) != 1 || got[0] != ids[1] {
		t.Fatalf("ẩn rồi vẫn trong danh sách mặc định: %v", got)
	}
	if got := read("worker_person_id=" + w1 + "&include_hidden=true"); len(got) != 2 {
		t.Fatalf("include_hidden=true: %v", got)
	}
	if got := read("worker_person_id=" + strconv.FormatInt(e.worker2, 10)); len(got) != 0 {
		t.Fatalf("người khác: %v", got)
	}
}
