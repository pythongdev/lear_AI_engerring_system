// Việc giao trỏ tới bài có sẵn (DTN-08, ADR-189 điểm 8; I-018, I-030, I-057).
package giaoviec_test

import (
	"context"
	"fmt"
	"net/http"
	"testing"
	"time"
)

func (k khung) bai(t *testing.T, ten, phan string) int64 {
	t.Helper()
	return k.so(t, `INSERT INTO shop.training_lesson (section_code, name, steps, pass_criteria, youtube_code, submission_code) VALUES ($1, $2, 'test-múc bột', 'test-không rách', 'dQw4w9WgXcQ', gen_random_uuid()::text) RETURNING id`, phan, ten)
}
func (k khung) anBai(t *testing.T, id int64) {
	t.Helper()
	k.so(t, `UPDATE shop.training_lesson SET hidden_at = now(), hidden_by_person_id = person_id WHERE id = $1 RETURNING id`, id)
}
func (k khung) taoCoBai(t *testing.T, nhan int64, bai any) traVe {
	t.Helper()
	return k.goi(t, "POST", "/assigned-tasks", k.chu, map[string]any{"content": "test-việc có bài", "assignee_person_id": nhan, "due_at": "2026-10-25T09:30:00+07:00", "training_lesson_id": bai})
}
func (k khung) sua(t *testing.T, id int64, them map[string]any) traVe {
	t.Helper()
	than := map[string]any{"content": "test-việc có bài, đã sửa", "assignee_person_id": k.nv, "reason": "test: sửa"}
	for a, b := range them {
		than[a] = b
	}
	return k.goi(t, "PUT", fmt.Sprintf("/assigned-tasks/%d", id), k.chu, than)
}
func baiCua(r map[string]any) map[string]any { b, _ := r["training_lesson"].(map[string]any); return b }
func (k khung) viecCua(t *testing.T, nguoi, id int64) map[string]any {
	t.Helper()
	r := k.goi(t, "GET", "/assigned-tasks/mine", nguoi, nil)
	canDat(t, r, http.StatusOK)
	for _, x := range r.body["assigned_tasks"].([]any) {
		if m := x.(map[string]any); int64(m["assigned_task_id"].(float64)) == id {
			return m
		}
	}
	return nil
}

func TestI030_GiaoViecTroToiBai(t *testing.T) {
	k := dung(t)
	bai, bai2, an := k.bai(t, "test-tráng mỏng", "trang_banh"), k.bai(t, "test-múc canh", "canh"), k.bai(t, "test-bài ẩn", "canh")
	k.anBai(t, an)

	// Để trống được: vắng trường hay null đều là không trỏ bài.
	for _, r := range []traVe{k.tao(t, k.chu, "test-không bài", k.nv), k.taoCoBai(t, k.nv, nil)} {
		canDat(t, r, http.StatusCreated)
		if v, co := r.body["training_lesson"]; !co || v != nil {
			t.Fatalf("việc không bài phải mang training_lesson null: %v", r.body)
		}
	}
	truoc := k.so(t, `SELECT count(*) FROM shop.assigned_task`)
	tuChoi(t, k.taoCoBai(t, k.nv, an), http.StatusConflict, "training_lesson_hidden", "")
	tuChoi(t, k.taoCoBai(t, k.nv, 999999999), http.StatusNotFound, "training_lesson_not_found", "")
	if sau := k.so(t, `SELECT count(*) FROM shop.assigned_task`); sau != truoc {
		t.Fatalf("bị từ chối mà vẫn ghi việc: %d → %d", truoc, sau)
	}

	r := k.taoCoBai(t, k.nv, bai)
	canDat(t, r, http.StatusCreated)
	id := r.so(t, "assigned_task_id")
	if b := baiCua(r.body); b["training_lesson_id"] != float64(bai) || b["name"] != "test-tráng mỏng" || b["hidden"] != false {
		t.Fatalf("bài của việc sai: %v", b)
	}

	// Bài ẩn sau khi giao: việc vẫn đọc được, mang cờ; sửa hạn hay nội dung không kẹt; nhưng không trỏ sang bài ẩn khác.
	k.anBai(t, bai)
	for _, them := range []map[string]any{{}, {"training_lesson_id": bai}} {
		r = k.sua(t, id, them)
		canDat(t, r, http.StatusOK)
		if b := baiCua(r.body); b["training_lesson_id"] != float64(bai) || b["hidden"] != true {
			t.Fatalf("sửa việc cũ (%v) làm mất bài đã ẩn: %v", them, b)
		}
	}
	tuChoi(t, k.sua(t, id, map[string]any{"training_lesson_id": an}), http.StatusConflict, "training_lesson_hidden", "")
	canDat(t, k.sua(t, id, map[string]any{"training_lesson_id": bai2}), http.StatusOK)
	tuChoi(t, k.sua(t, id, map[string]any{"training_lesson_id": bai}), http.StatusConflict, "training_lesson_hidden", "")
	r = k.sua(t, id, map[string]any{"training_lesson_id": nil})
	canDat(t, r, http.StatusOK)
	if r.body["training_lesson"] != nil {
		t.Fatalf("gỡ bài không được: %v", r.body)
	}
	// I-018: đổi bài là sửa có vết, đọc lại được bài cũ và bài mới.
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'assigned_task' AND target_row = $1
		AND (before_image->>'training_lesson_id') IS DISTINCT FROM (after_image->>'training_lesson_id')`, id); n != 2 {
		t.Fatalf("muốn hai vết đổi bài, có %d", n)
	}
}

func TestI057_NguoiNhanChiDocDungBaiCuaViecMinh(t *testing.T) {
	k := dung(t)
	// Người nhận không có tài khoản nên lộ trình chỉ có phần chung: bài canh là bài ngoài lộ trình.
	bai := k.bai(t, "test-bài ngoài lộ trình", "canh")
	k.bai(t, "test-bài không giao", "canh")
	r := k.taoCoBai(t, k.nv, bai)
	canDat(t, r, http.StatusCreated)
	id := r.so(t, "assigned_task_id")

	v := k.viecCua(t, k.nv, id)
	b := baiCua(v)
	if b["training_lesson_id"] != float64(bai) || b["section"] != "canh" || b["steps"] != "test-múc bột" || b["pass_criteria"] != "test-không rách" || b["youtube_code"] != "dQw4w9WgXcQ" || b["hidden"] != false {
		t.Fatalf("người nhận không đọc được đúng bài: %v", b)
	}
	if len(b) != 8 {
		t.Fatalf("bài của việc mang trường lạ: %v", b)
	}
	if k.viecCua(t, k.nv2, id) != nil {
		t.Fatal("người khác đọc được việc")
	}
	k.anBai(t, bai)
	if b = baiCua(k.viecCua(t, k.nv, id)); b["hidden"] != true || b["steps"] != "test-múc bột" {
		t.Fatalf("việc cũ trỏ bài đã ẩn phải vẫn đọc được, kèm cờ: %v", b)
	}
	// Giao lại cho người khác hay ẩn việc thì người cũ thôi đọc được bài.
	canDat(t, k.sua(t, id, map[string]any{"assignee_person_id": k.nv2}), http.StatusOK)
	if k.viecCua(t, k.nv, id) != nil || k.viecCua(t, k.nv2, id) == nil {
		t.Fatal("giao lại mà quyền đọc bài không đi theo người nhận")
	}
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/assigned-tasks/%d/hiding", id), k.chu, map[string]any{"reason": "test: ẩn"}), http.StatusOK)
	if k.viecCua(t, k.nv2, id) != nil {
		t.Fatal("việc đã ẩn mà bài còn đọc được")
	}
}

// Ax-2: bài đang được ẩn ở giao dịch khác thì người giao phải chờ, rồi bị từ chối; không lọt một việc mới trỏ bài đã ẩn.
func TestI030_GiaoViecCungLucAnBai(t *testing.T) {
	k := dung(t)
	bai := k.bai(t, "test-bài sắp ẩn", "canh")
	tx, err := k.owner.Begin(k.ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(context.Background())
	if _, err := tx.Exec(k.ctx, `SELECT set_config('shop.revision_reason', 'test: ẩn bài', true), set_config('shop.actor_person_id', $1::text, true)`, fmt.Sprint(k.chu)); err != nil {
		t.Fatal(err)
	}
	if _, err := tx.Exec(k.ctx, `UPDATE shop.training_lesson SET hidden_at = now(), hidden_by_person_id = person_id WHERE id = $1`, bai); err != nil {
		t.Fatal(err)
	}
	xong := make(chan traVe, 1)
	go func() { xong <- k.taoCoBai(t, k.nv, bai) }()
	cho := false
	for han := time.Now().Add(20 * time.Second); !cho && time.Now().Before(han); time.Sleep(20 * time.Millisecond) {
		select {
		case r := <-xong:
			t.Fatalf("giao việc không chờ lần ẩn đang dở: %d %v", r.status, r.body)
		default:
		}
		// Danh sách kết nối bị chụp lại ở lần đọc đầu của giao dịch: xoá bản chụp để thấy cả kết nối mở sau.
		if _, err := tx.Exec(k.ctx, `SELECT pg_stat_clear_snapshot()`); err != nil {
			t.Fatal(err)
		}
		if err := tx.QueryRow(k.ctx, `SELECT EXISTS (SELECT 1 FROM pg_stat_activity WHERE pg_backend_pid() = ANY (pg_blocking_pids(pid)))`).Scan(&cho); err != nil {
			t.Fatal(err)
		}
	}
	if !cho {
		t.Fatal("không thấy lời giao việc chờ khoá của bài")
	}
	if err := tx.Commit(k.ctx); err != nil {
		t.Fatal(err)
	}
	tuChoi(t, <-xong, http.StatusConflict, "training_lesson_hidden", "")
	if n := k.so(t, `SELECT count(*) FROM shop.assigned_task WHERE training_lesson_id = $1`, bai); n != 0 {
		t.Fatalf("lọt %d việc trỏ bài đã ẩn", n)
	}
}
