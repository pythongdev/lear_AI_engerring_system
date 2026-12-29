// DTN-02 (ADR-189 điểm 4, 5, 6, 9; I-031, I-057): ghi nhận theo bài, lộ trình và trạng thái.
package daotao_test

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	"banhcuon/be/internal/daotao"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

const (
	sqlDanhGia = `INSERT INTO shop.staff_review (worker_person_id, period_code, period_start_date, rating_code, remark)
		VALUES ($1, 'month', date_trunc('month', now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'ok', $2)`
	sqlGhiChu = `INSERT INTO shop.staff_note (worker_person_id, body) VALUES ($1, $2)`
)

// bai thêm một bài của một phần, trả mã.
func (k khung) bai(t *testing.T, n int, phan string) int64 {
	t.Helper()
	r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(fmt.Sprintf("57000000-0000-4000-8000-%012d", n), map[string]any{"section": phan, "name": "test-" + phan}))
	canDat(t, r, 201)
	return r.so(t, "training_lesson_id")
}

// vai mở tài khoản cho một người rồi đặt vai.
func (k khung) vai(t *testing.T, nguoi int64, vai string) {
	t.Helper()
	testhelper.Session(t, nguoi)
	if err := k.coVet(func(tx pgx.Tx) error {
		_, err := tx.Exec(k.ctx, "UPDATE shop.account SET role_code = $2 WHERE person_id = $1", nguoi, vai)
		return err
	}); err != nil {
		t.Fatal(err)
	}
}

func ghiBai(nguoi, bai int64, dau int, danhGia string, chu any) map[string]any {
	p := map[string]any{"trainee_person_id": nguoi, "training_lesson_id": bai, "rating": danhGia, "submission_code": fmt.Sprintf("57100000-0000-4000-8000-%012d", dau)}
	if chu != nil {
		p["remark"] = chu
	}
	return p
}

// cua trả tiến độ của một người trong cửa đọc chung.
func (k khung) cua(t *testing.T, nguoi int64) map[string]any {
	t.Helper()
	for _, x := range k.danhSach(t, "/training-progress", "people") {
		if x["person_id"] == float64(nguoi) {
			return x
		}
	}
	return nil
}

func motBai(t *testing.T, tienDo map[string]any, bai int64) map[string]any {
	t.Helper()
	for _, x := range tienDo["lessons"].([]any) {
		if m := x.(map[string]any); m["training_lesson_id"] == float64(bai) {
			return m
		}
	}
	return nil
}

func cacPhanCua(tienDo map[string]any) string {
	out := []string{}
	for _, x := range tienDo["sections"].([]any) {
		m := x.(map[string]any)
		ten := m["section"].(string)
		if m["added"] == true {
			ten += "+"
		}
		out = append(out, ten)
	}
	return strings.Join(out, " ")
}

func TestI057_BonTrangThaiSuyTuLanGhiCuoi(t *testing.T) {
	k := dung(t)
	k.vai(t, k.nv, "trang_banh")
	bai := k.bai(t, 1, "trang_banh")
	la := func(muon string) {
		t.Helper()
		chung := motBai(t, k.cua(t, k.nv), bai)["status"]
		rieng := motBai(t, k.goi(t, "GET", "/training-progress/current", k.nv, nil).body, bai)["status"]
		if chung != muon || rieng != muon {
			t.Fatalf("muốn %s, cửa chung %v, cửa người học %v", muon, chung, rieng)
		}
	}
	la("not_started")
	for range 2 {
		canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", bai), k.nv, nil), 200)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.training_lesson_view WHERE person_id = $1", k.nv); n != 1 {
		t.Fatalf("bấm hai lần ra %d dấu đã xem", n)
	}
	la("viewed")
	r := k.goi(t, "POST", "/training-records", k.quay, ghiBai(k.nv, bai, 1, "not_yet", "test-đổ nhiều bột"))
	canDat(t, r, 201)
	if r.body["training_lesson_id"] != float64(bai) || r.body["training_lesson_name"] != "test-trang_banh" {
		t.Fatalf("ghi nhận không mang bài: %v", r.body)
	}
	la("needs_coaching")
	r = k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, bai, 2, "pass", nil))
	canDat(t, r, 201)
	dat := r.so(t, "training_record_id")
	la("passed")
	// Bấm đã xem sau khi đã ghi thì không đổi gì.
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", bai), k.nv, nil), 200)
	la("passed")
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-records/%d/hiding", dat), k.chu, map[string]any{"reason": "test"}), 200)
	la("needs_coaching")
	x := motBai(t, k.cua(t, k.nv), bai)["last_record"].(map[string]any)
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-records/%.0f/hiding", x["training_record_id"]), k.chu, map[string]any{"reason": "test"}), 200)
	la("viewed")
}

func TestI057_LoTrinhTheoVaiVaPhanChonThem(t *testing.T) {
	k := dung(t)
	for vai, muon := range map[string]string{
		"quay":         "chung quay",
		"trang_banh":   "chung trang_banh di_giao",
		"gap_banh":     "chung gap_banh di_giao",
		"canh_don_ban": "chung canh don_ban di_giao",
	} {
		k.vai(t, k.nv, vai)
		x := k.cua(t, k.nv)
		if co := cacPhanCua(x); co != muon || x["role"] != vai {
			t.Fatalf("vai %s: %q %v", vai, co, x["role"])
		}
	}
	// Người chưa có tài khoản: chỉ phần chung và phần chủ quán chọn.
	if x := k.cua(t, k.nv2); cacPhanCua(x) != "chung" || x["role"] != nil {
		t.Fatalf("người không vai: %v", x)
	}
	duong := func(phan string) string {
		return fmt.Sprintf("/people/%d/training-sections/%s", k.nv2, phan)
	}
	var cho sync.WaitGroup
	for range 5 {
		cho.Go(func() { k.goi(t, "PUT", duong("canh"), k.chu, map[string]any{"added": true}) })
	}
	cho.Wait()
	r := k.goi(t, "PUT", duong("quay"), k.chu, map[string]any{"added": true})
	canDat(t, r, 200)
	if co := cacPhanCua(r.body); co != "chung quay+ canh+" {
		t.Fatalf("chọn thêm: %q", co)
	}
	r = k.goi(t, "PUT", duong("canh"), k.chu, map[string]any{"added": false})
	canDat(t, r, 200)
	if co := cacPhanCua(r.body); co != "chung quay+" {
		t.Fatalf("bỏ chọn: %q", co)
	}
	// Phần đã có theo vai thì chọn thêm không làm nó thành phần thêm.
	k.vai(t, k.nv, "gap_banh")
	r = k.goi(t, "PUT", fmt.Sprintf("/people/%d/training-sections/gap_banh", k.nv), k.chu, map[string]any{"added": true})
	canDat(t, r, 200)
	if co := cacPhanCua(r.body); co != "chung gap_banh di_giao" {
		t.Fatalf("chọn phần đã có: %q", co)
	}
	tuChoi(t, k.goi(t, "PUT", duong("chung"), k.chu, map[string]any{"added": true}), 400, "invalid_request", "section")
	tuChoi(t, k.goi(t, "PUT", duong("canh"), k.chu, map[string]any{}), 400, "invalid_request", "added")
	tuChoi(t, k.goi(t, "PUT", "/people/999999999/training-sections/canh", k.chu, map[string]any{"added": true}), 404, "person_not_found", "")
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/people/%d/training-sections/canh", k.chu), k.chu, map[string]any{"added": true}), 400, "invalid_request", "person_id")
	if k.cua(t, k.chu) != nil {
		t.Fatal("chủ quán không phải người học")
	}
}

func TestI031_GhiNhanGanBaiBuocCoDanhGia(t *testing.T) {
	k := dung(t)
	bai := k.bai(t, 2, "chung")
	truoc := k.so(t, "SELECT count(*) FROM shop.training_record")
	thieu := ghiBai(k.nv, bai, 3, "pass", "test-lời")
	delete(thieu, "rating")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, thieu), 400, "invalid_request", "rating")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, bai, 3, "not_yet", nil)), 400, "invalid_request", "remark")
	khongDau := ghiBai(k.nv, bai, 3, "pass", nil)
	delete(khongDau, "submission_code")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, khongDau), 400, "invalid_request", "submission_code")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, 999999999, 3, "pass", nil)), 404, "training_lesson_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(999999999, bai, 3, "pass", nil)), 404, "person_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.chu, bai, 3, "pass", nil)), 400, "invalid_request", "trainee_person_id")
	if n := k.so(t, "SELECT count(*) FROM shop.training_record"); n != truoc {
		t.Fatal("lời từ chối mà vẫn ghi")
	}
	// Ghi nhận không gắn bài vẫn như cũ: chưa làm được mà không nói vì sao, chỉ có lời.
	for _, p := range []map[string]any{{"trainee_person_id": k.nv, "rating": "not_yet"}, {"trainee_person_id": k.nv, "remark": "test-lời rời"}} {
		r := k.goi(t, "POST", "/training-records", k.chu, p)
		canDat(t, r, 201)
		if r.body["training_lesson_id"] != nil {
			t.Fatalf("ghi nhận rời mang bài: %v", r.body)
		}
	}
	// Sửa ghi nhận gắn bài giữ cùng luật; ghi nhận rời không bị luật ấy.
	r := k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, bai, 4, "pass", nil))
	canDat(t, r, 201)
	duong := fmt.Sprintf("/training-records/%d", r.so(t, "training_record_id"))
	tuChoi(t, k.goi(t, "PUT", duong, k.chu, map[string]any{"remark": "test", "reason": "test"}), 400, "invalid_request", "rating")
	tuChoi(t, k.goi(t, "PUT", duong, k.chu, map[string]any{"rating": "not_yet", "reason": "test"}), 400, "invalid_request", "remark")
	canDat(t, k.goi(t, "PUT", duong, k.chu, map[string]any{"rating": "not_yet", "remark": "test-chậm", "reason": "test"}), 200)
	// Bài đã ẩn: không ghi thêm được, ghi nhận cũ vẫn đọc được, bài rời lộ trình.
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/hiding", bai), k.chu, map[string]any{"reason": "test"}), 200)
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, bai, 5, "pass", nil)), 409, "training_lesson_hidden", "")
	if motBai(t, k.cua(t, k.nv), bai) != nil {
		t.Fatal("bài ẩn còn trong lộ trình")
	}
	ds := k.danhSach(t, fmt.Sprintf("/training-records?trainee_person_id=%d", k.nv), "training_records")
	if !slices.ContainsFunc(ds, func(x map[string]any) bool { return x["training_lesson_id"] == float64(bai) }) {
		t.Fatal("ẩn bài làm mất ghi nhận cũ")
	}
}

func TestI024_GuiLaiGhiNhanTheoBaiKhongGhiDoi(t *testing.T) {
	k := dung(t)
	bai := k.bai(t, 3, "chung")
	than := ghiBai(k.nv, bai, 6, "not_yet", "test-chậm tay")
	var cho sync.WaitGroup
	kq := make([]traVe, 5)
	for i := range kq {
		cho.Go(func() { kq[i] = k.goi(t, "POST", "/training-records", k.chu, than) })
	}
	cho.Wait()
	moi := 0
	for _, r := range kq {
		if r.status == 201 {
			moi++
		} else {
			canDat(t, r, 200)
		}
	}
	if n := k.so(t, "SELECT count(*) FROM shop.training_record WHERE training_lesson_id = $1", bai); moi != 1 || n != 1 {
		t.Fatalf("năm lần gửi: %d lần báo mới, %d dòng", moi, n)
	}
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, bai, 6, "pass", nil)), 409, "submission_code_conflict", "")
	tuChoi(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv2, bai, 6, "not_yet", "test-chậm tay")), 409, "submission_code_conflict", "")
	// Ghi nhận đã sửa rồi lần gửi cũ mới tới lại: trả bản đang có, không báo đụng dấu.
	r := k.goi(t, "POST", "/training-records", k.chu, than)
	canDat(t, r, 200)
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/training-records/%d", r.so(t, "training_record_id")), k.chu, map[string]any{"rating": "pass", "reason": "test"}), 200)
	if r = k.goi(t, "POST", "/training-records", k.chu, than); r.status != 200 || r.body["rating"] != "pass" {
		t.Fatalf("gửi lại sau khi sửa: %d %v", r.status, r.body)
	}
}

func TestI057_DanhDauNhanhBoQuaBaiDaGhi(t *testing.T) {
	k := dung(t)
	k.vai(t, k.nv, "quay")
	moi, kem, xem := k.bai(t, 4, "quay"), k.bai(t, 5, "quay"), k.bai(t, 6, "quay")
	canDat(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, kem, 7, "not_yet", "test-còn nhầm")), 201)
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", xem), k.nv, nil), 200)
	duong := fmt.Sprintf("/people/%d/training-sections/quay/quick-pass", k.nv)
	var cho sync.WaitGroup
	for range 5 {
		cho.Go(func() { k.goi(t, "POST", duong, k.chu, nil) })
	}
	cho.Wait()
	r := k.goi(t, "POST", duong, k.chu, nil)
	canDat(t, r, 200)
	for bai, muon := range map[int64]string{moi: "passed", xem: "passed", kem: "needs_coaching"} {
		if co := motBai(t, r.body, bai)["status"]; co != muon {
			t.Fatalf("bài %d: muốn %s, nhận %v", bai, muon, co)
		}
		if n := k.so(t, "SELECT count(*) FROM shop.training_record WHERE trainee_person_id = $1 AND training_lesson_id = $2", k.nv, bai); n != 1 {
			t.Fatalf("bài %d có %d lần ghi", bai, n)
		}
	}
	if r.body["next_training_lesson_id"] != float64(kem) {
		t.Fatalf("bài dạy tiếp phải là chỗ đang vướng: %v", r.body["next_training_lesson_id"])
	}
	tuChoi(t, k.goi(t, "POST", fmt.Sprintf("/people/%d/training-sections/canh/quick-pass", k.nv), k.chu, nil), 400, "invalid_request", "section")
}

// Hai lần đánh dấu nhanh cùng đứng ngay trước câu ghi: không có khoá người học thì ra hai dòng, database không chặn hộ.
func TestI057_DanhDauNhanhCungLucKhongGhiDoi(t *testing.T) {
	k := dung(t)
	k.vai(t, k.nv, "quay")
	bai := k.bai(t, 11, "quay")
	conn, err := pgx.Connect(k.ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close(k.ctx)
	giu, err := conn.Begin(k.ctx)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = giu.Exec(k.ctx, "SELECT 1 FROM shop.training_lesson WHERE id = $1 FOR UPDATE", bai); err != nil {
		t.Fatal(err)
	}
	var cho sync.WaitGroup
	kq := make([]traVe, 2)
	for i := range kq {
		cho.Go(func() {
			kq[i] = k.goi(t, "POST", fmt.Sprintf("/people/%d/training-sections/quay/quick-pass", k.nv), k.chu, nil)
		})
	}
	time.Sleep(400 * time.Millisecond)
	if err = giu.Rollback(k.ctx); err != nil {
		t.Fatal(err)
	}
	cho.Wait()
	for _, r := range kq {
		canDat(t, r, 200)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.training_record WHERE training_lesson_id = $1", bai); n != 1 {
		t.Fatalf("hai lần bấm cùng lúc ra %d lần ghi", n)
	}
}

// Dạy tiếp: đang cần kèm, rồi đã xem chờ kèm, rồi chưa học.
func TestI057_BaiDayTiepTheoThuTu(t *testing.T) {
	k := dung(t)
	k.vai(t, k.nv, "quay")
	chuaHoc, daXem, canKem := k.bai(t, 12, "chung"), k.bai(t, 13, "quay"), k.bai(t, 14, "quay")
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", daXem), k.nv, nil), 200)
	canDat(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, canKem, 12, "not_yet", "test-chậm")), 201)
	for i, bai := range []int64{canKem, daXem} {
		if co := k.cua(t, k.nv)["next_training_lesson_id"]; co != float64(bai) {
			t.Fatalf("lượt %d: muốn bài %d, nhận %v", i, bai, co)
		}
		canDat(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, bai, 13+i, "pass", nil)), 201)
	}
	// Các ca khác trong gói để lại bài của phần chung, nên bài chưa học đầu tiên có thể là bài cũ hơn.
	co := k.cua(t, k.nv)
	tiep, ok := co["next_training_lesson_id"].(float64)
	if !ok || motBai(t, co, int64(tiep))["status"] != "not_started" || motBai(t, co, chuaHoc)["status"] != "not_started" {
		t.Fatalf("hết bài vướng thì tới bài chưa học: %v", co["next_training_lesson_id"])
	}
}

// Người học chỉ thấy lộ trình và lời ghi theo bài của chính mình (U-172, ADR-189 điểm 9).
func TestI057_CuaNguoiHocKhongLoThuKhac(t *testing.T) {
	k := dung(t)
	k.vai(t, k.nv, "trang_banh")
	trong, ngoai := k.bai(t, 7, "trang_banh"), k.bai(t, 8, "quay")
	canDat(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, trong, 8, "not_yet", "test-LỜI-CỦA-BÀI")), 201)
	canDat(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv2, trong, 9, "not_yet", "BÍ-MẬT-người khác")), 201)
	canDat(t, k.goi(t, "POST", "/training-records", k.chu, ghiBai(k.nv, ngoai, 10, "not_yet", "BÍ-MẬT-bài ngoài lộ trình")), 201)
	canDat(t, k.goi(t, "POST", "/training-records", k.chu, map[string]any{"trainee_person_id": k.nv, "remark": "BÍ-MẬT-ghi nhận rời"}), 201)
	if err := k.coVet(func(tx pgx.Tx) error {
		if _, err := tx.Exec(k.ctx, sqlDanhGia, k.nv, "BÍ-MẬT-đánh giá theo kỳ"); err != nil {
			return err
		}
		_, err := tx.Exec(k.ctx, sqlGhiChu, k.nv, "BÍ-MẬT-ghi chú riêng")
		return err
	}); err != nil {
		t.Fatal(err)
	}
	r := k.goi(t, "GET", "/training-progress/current", k.nv, nil)
	canDat(t, r, 200)
	raw := fmt.Sprint(r.body)
	if strings.Contains(raw, "BÍ-MẬT") || !strings.Contains(raw, "test-LỜI-CỦA-BÀI") {
		t.Fatalf("cửa người học: %s", raw)
	}
	if motBai(t, r.body, ngoai) != nil || motBai(t, r.body, trong)["last_record"].(map[string]any)["person_name"] != nil {
		t.Fatalf("cửa người học lộ bài ngoài lộ trình hay tên người ghi: %s", raw)
	}
	tuChoi(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", ngoai), k.nv, nil), 404, "training_lesson_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/training-lessons/999999999/view", k.nv, nil), 404, "training_lesson_not_found", "")
	// Bấm hộ người khác: thân có gì cũng chỉ ghi cho người của phiên.
	canDat(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", trong), k.nv, map[string]any{"person_id": k.nv2}), 200)
	if n := k.so(t, "SELECT count(*) FROM shop.training_lesson_view WHERE person_id = $1", k.nv2); n != 0 {
		t.Fatal("bấm hộ được người khác")
	}
	// Chủ quán không phải người học.
	r = k.goi(t, "GET", "/training-progress/current", k.chu, nil)
	canDat(t, r, 200)
	if len(r.body["lessons"].([]any)) != 0 || len(r.body["sections"].([]any)) != 0 {
		t.Fatalf("lộ trình của chủ quán: %v", r.body)
	}
	tuChoi(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/view", trong), k.chu, nil), 404, "training_lesson_not_found", "")
}

func TestI057_QuyenCuaCacCuaLoTrinh(t *testing.T) {
	k := dung(t)
	bai := k.bai(t, 9, "chung")
	phan := fmt.Sprintf("/people/%d/training-sections/canh", k.nv)
	for _, c := range []struct {
		method, path      string
		body              any
		quay, nv          int
		maQuay, maNguoiLa string
	}{
		{"GET", "/training-progress", nil, 200, 403, "", "not_on_counter_duty"},
		{"GET", "/training-progress/current", nil, 200, 200, "", ""},
		{"POST", fmt.Sprintf("/training-lessons/%d/view", bai), nil, 200, 200, "", ""},
		{"PUT", phan, map[string]any{"added": true}, 403, 403, "owner_only", "owner_only"},
		{"POST", phan + "/quick-pass", nil, 403, 403, "owner_only", "owner_only"},
	} {
		tuChoi(t, k.goi(t, c.method, c.path, 0, c.body), 401, "unauthenticated", "")
		for _, n := range []struct {
			id     int64
			status int
			code   string
		}{{k.quay, c.quay, c.maQuay}, {k.nv, c.nv, c.maNguoiLa}} {
			if r := k.goi(t, c.method, c.path, n.id, c.body); n.status == 200 {
				canDat(t, r, 200)
			} else {
				tuChoi(t, r, n.status, n.code, "")
			}
		}
	}
}

func TestQC14_HinhLoTrinhTruocQuyenVaDatabase(t *testing.T) {
	r := gin.New()
	daotao.Routes(r, daotao.NewService(nil, t.TempDir()))
	for _, c := range []struct{ method, path, body, field string }{
		{"POST", "/training-lessons/0/view", "", "training_lesson_id"},
		{"PUT", "/people/x/training-sections/canh", "{}", "person_id"},
		{"PUT", "/people/1/training-sections/bep", "{}", "section"},
		{"POST", "/people/1/training-sections/bep/quick-pass", "", "section"},
		{"POST", "/training-records", `{"trainee_person_id":1,"rating":"pass","training_lesson_id":0}`, "training_lesson_id"},
		{"POST", "/training-records", `{"trainee_person_id":1,"rating":"pass","submission_code":"x"}`, "submission_code"},
		{"POST", "/training-records", `{"trainee_person_id":1,"remark":"a\u0000b"}`, "remark"},
		{"POST", "/training-records", `{"trainee_person_id":1,"remark":"` + strings.Repeat("ă", 501) + `"}`, "remark"},
	} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(c.method, c.path, strings.NewReader(c.body)))
		if w.Code != http.StatusBadRequest || !strings.Contains(w.Body.String(), `"field":"`+c.field+`"`) {
			t.Fatalf("%s %s: muốn 400 field=%s, nhận %d %s", c.method, c.path, c.field, w.Code, w.Body.String())
		}
	}
}
