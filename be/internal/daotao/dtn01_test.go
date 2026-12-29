// DTN-01 (ADR-189 điểm 1, 2, 3, 7; I-056): kho bài học theo vị trí.
package daotao_test

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"banhcuon/be/internal/daotao"
	"github.com/gin-gonic/gin"
)

const maVideoThu = "dQw4w9WgX_-"

func dauBai(n int) string { return fmt.Sprintf("56000000-0000-4000-8000-%012d", n) }

// baiMau là thân đủ ô của một bài; doi ghi đè từng ô, nil là bỏ ô ấy.
func baiMau(dau string, doi map[string]any) map[string]any {
	p := map[string]any{"section": "trang_banh", "name": "test-tráng mỏng", "steps": "Múc bột\nXoay muôi", "pass_criteria": "Mười cái không rách", "submission_code": dau}
	for k, v := range doi {
		if v == nil {
			delete(p, k)
		} else {
			p[k] = v
		}
	}
	return p
}

func (k khung) soBai(t *testing.T) string {
	t.Helper()
	return fmt.Sprintf("%d/%d", k.so(t, "SELECT count(*) FROM shop.training_lesson"),
		k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'training_lesson'"))
}

func TestI056_ChiChuQuanGhiBaiQuayChiDoc(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(1), nil))
	canDat(t, r, http.StatusCreated)
	id := r.so(t, "training_lesson_id")
	if r.body["person_id"] != float64(k.chu) || r.body["version"] != float64(1) || r.body["youtube_code"] != nil || r.body["common_mistakes"] != nil {
		t.Fatalf("bài vừa thêm sai: %v", r.body)
	}
	truoc := k.soBai(t)
	sua := baiMau("", map[string]any{"version": 1, "name": "test-khác"})
	for _, nguoi := range []struct {
		ten    string
		id     int64
		status int
		doc    int
		code   string
	}{
		{"người đứng quầy", k.quay, 403, 200, "owner_only"},
		{"người làm không đứng quầy", k.nv, 403, 403, "owner_only"},
		{"không phiên", 0, 401, 401, "unauthenticated"},
	} {
		t.Run(nguoi.ten, func(t *testing.T) {
			tuChoi(t, k.goi(t, "POST", "/training-lessons", nguoi.id, baiMau(dauBai(2), nil)), nguoi.status, nguoi.code, "")
			tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/training-lessons/%d", id), nguoi.id, sua), nguoi.status, nguoi.code, "")
			tuChoi(t, k.goi(t, "POST", fmt.Sprintf("/training-lessons/%d/hiding", id), nguoi.id, map[string]any{"reason": "test"}), nguoi.status, nguoi.code, "")
			r := k.goi(t, "GET", "/training-lessons", nguoi.id, nil)
			canDat(t, r, nguoi.doc)
			if _, co := r.body["training_lessons"]; co != (nguoi.doc == 200) {
				t.Fatalf("đọc bài: %v", r.body)
			}
		})
	}
	if sau := k.soBai(t); sau != truoc {
		t.Fatalf("lời từ chối mà dữ liệu vẫn đổi: %s → %s", truoc, sau)
	}
}

func TestI056_BaiThieuOBiTuChoiDungO(t *testing.T) {
	k := dung(t)
	truoc := k.soBai(t)
	for _, c := range []struct {
		field string
		doi   map[string]any
	}{
		{"section", map[string]any{"section": nil}},
		{"section", map[string]any{"section": "bep"}},
		{"name", map[string]any{"name": nil}},
		{"name", map[string]any{"name": " \n "}},
		{"name", map[string]any{"name": strings.Repeat("ă", 101)}},
		{"name", map[string]any{"name": 5}},
		{"steps", map[string]any{"steps": nil}},
		{"steps", map[string]any{"steps": "a\x00b"}},
		{"common_mistakes", map[string]any{"common_mistakes": "a\x00b"}},
		{"steps", map[string]any{"steps": strings.Repeat("ă", 5001)}},
		{"pass_criteria", map[string]any{"pass_criteria": "  "}},
		{"common_mistakes", map[string]any{"common_mistakes": strings.Repeat("ă", 5001)}},
		{"youtube_link", map[string]any{"youtube_link": "https://vimeo.com/1"}},
		{"submission_code", map[string]any{"submission_code": "x"}},
	} {
		tuChoi(t, k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(3), c.doi)), 400, "invalid_request", c.field)
	}
	if sau := k.soBai(t); sau != truoc {
		t.Fatalf("bài sai hình mà dữ liệu vẫn đổi: %s → %s", truoc, sau)
	}
	// Đúng trần thì nhận; ô lỗi hay gặp chỉ có khoảng trắng là không có.
	r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(4), map[string]any{"name": strings.Repeat("ă", 100), "common_mistakes": "  "}))
	canDat(t, r, 201)
	if r.body["common_mistakes"] != nil {
		t.Fatalf("lỗi hay gặp trắng phải là null: %v", r.body)
	}
}

func TestI056_LinkYoutubeBonDangChiCatMa(t *testing.T) {
	k := dung(t)
	for i, link := range []string{
		"https://youtu.be/" + maVideoThu,
		"https://youtu.be/" + maVideoThu + "?si=abc&t=30",
		"https://www.youtube.com/watch?v=" + maVideoThu,
		"https://m.youtube.com/watch?app=desktop&v=" + maVideoThu + "&list=PLabc",
		"https://www.youtube.com/shorts/" + maVideoThu + "?feature=share",
		"https://youtube.com/live/" + maVideoThu + "/",
		"  youtu.be/" + maVideoThu + "  ",
		"HTTPS://WWW.YouTube.com/watch?v=" + maVideoThu,
	} {
		r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(100+i), map[string]any{"youtube_link": link}))
		canDat(t, r, 201)
		if r.body["youtube_code"] != maVideoThu {
			t.Fatalf("%s: %v", link, r.body["youtube_code"])
		}
	}
	truoc := k.soBai(t)
	for _, link := range []string{
		"https://www.youtube.com/@banhcuon",
		"https://www.youtube.com/channel/UCabcdefghijk",
		"https://www.youtube.com/playlist?list=PLabcdefghi",
		"https://www.youtube.com/watch?list=PLabcdefghi",
		"https://www.youtube.com/watch?v=ngan",
		"https://youtu.be/",
		"https://youtu.be/" + maVideoThu + "x",
		"https://evil.example/watch?v=" + maVideoThu,
		"https://youtube.com.evil.example/watch?v=" + maVideoThu,
		"https://youtube.com@evil.example/watch?v=" + maVideoThu,
		"javascript:alert(1)//youtu.be/" + maVideoThu,
		"ftp://youtu.be/" + maVideoThu,
		maVideoThu,
		"%zz",
	} {
		tuChoi(t, k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(200), map[string]any{"youtube_link": link})), 400, "invalid_request", "youtube_link")
	}
	if sau := k.soBai(t); sau != truoc {
		t.Fatalf("link sai mà dữ liệu vẫn đổi: %s → %s", truoc, sau)
	}
}

func TestI024_GuiLaiBaiHocKhongRaHaiBai(t *testing.T) {
	k := dung(t)
	truoc := k.so(t, "SELECT count(*) FROM shop.training_lesson")
	var cho sync.WaitGroup
	kq := make([]traVe, 6)
	for i := range kq {
		cho.Go(func() { kq[i] = k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(5), nil)) })
	}
	cho.Wait()
	moi := 0
	for _, r := range kq {
		if r.status == 201 {
			moi++
		} else if r.status != 200 {
			t.Fatalf("gửi lại: %d %v", r.status, r.body)
		}
		if r.so(t, "training_lesson_id") != kq[0].so(t, "training_lesson_id") {
			t.Fatal("gửi lại ra bài khác")
		}
	}
	if n := k.so(t, "SELECT count(*) FROM shop.training_lesson"); moi != 1 || n != truoc+1 {
		t.Fatalf("sáu lần gửi: %d lần báo mới, %d bài", moi, n-truoc)
	}
	tuChoi(t, k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(5), map[string]any{"name": "test-bài khác"})), 409, "submission_code_conflict", "")
}

func TestI056_HaiNguoiSuaCungLucKhongDe(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(6), map[string]any{"youtube_link": "https://youtu.be/" + maVideoThu}))
	canDat(t, r, 201)
	duong := fmt.Sprintf("/training-lessons/%d", r.so(t, "training_lesson_id"))

	var cho sync.WaitGroup
	kq := make([]traVe, 6)
	for i := range kq {
		cho.Go(func() {
			kq[i] = k.goi(t, "PUT", duong, k.chu, baiMau("", map[string]any{"version": 1, "name": fmt.Sprintf("test-người %d", i)}))
		})
	}
	cho.Wait()
	thang := map[string]any(nil)
	for _, r := range kq {
		if r.status == 200 {
			if thang != nil {
				t.Fatal("hai lần sửa cùng một bản đều được nhận")
			}
			thang = r.body
		} else {
			tuChoi(t, r, 409, "training_lesson_changed", "")
		}
	}
	// Sửa thay cả bài: không gửi link là gỡ video.
	if thang == nil || thang["version"] != float64(2) || thang["youtube_code"] != nil {
		t.Fatalf("bản thắng: %v", thang)
	}
	tuChoi(t, k.goi(t, "PUT", duong, k.chu, baiMau("", nil)), 400, "invalid_request", "version")
	// Bấm lưu mà không đổi gì thì số bản đứng yên.
	r = k.goi(t, "PUT", duong, k.chu, baiMau("", map[string]any{"version": 2, "name": thang["name"]}))
	canDat(t, r, 200)
	if r.body["version"] != float64(2) {
		t.Fatalf("lưu không đổi gì mà số bản đổi: %v", r.body)
	}
	// Gửi lại lần thêm sau khi bài đã sửa thì trả bài đang có, không đè.
	r = k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(6), map[string]any{"youtube_link": "https://youtu.be/" + maVideoThu}))
	canDat(t, r, 200)
	if r.body["name"] != thang["name"] {
		t.Fatalf("gửi lại đè bài đã sửa: %v", r.body)
	}
	tuChoi(t, k.goi(t, "PUT", "/training-lessons/999999999", k.chu, baiMau("", map[string]any{"version": 1})), 404, "training_lesson_not_found", "")
}

func TestI056_SuaThayDuSauO(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(8), nil))
	canDat(t, r, 201)
	duong := fmt.Sprintf("/training-lessons/%d", r.so(t, "training_lesson_id"))
	moi := map[string]any{"section": "canh", "name": "test-tên mới", "steps": "bước mới", "pass_criteria": "tiêu chí mới", "common_mistakes": "lỗi mới"}
	gui := map[string]any{"version": 1, "youtube_link": "https://youtu.be/" + maVideoThu}
	for o, v := range moi {
		gui[o] = v
	}
	canDat(t, k.goi(t, "PUT", duong, k.chu, gui), 200)
	moi["youtube_code"] = maVideoThu
	for _, x := range k.danhSach(t, "/training-lessons", "training_lessons") {
		if x["training_lesson_id"] != r.body["training_lesson_id"] {
			continue
		}
		for o, v := range moi {
			if x[o] != v {
				t.Fatalf("ô %s sau khi sửa: muốn %v, nhận %v", o, v, x[o])
			}
		}
		return
	}
	t.Fatal("sửa xong không thấy bài")
}

func TestI056_AnBaiCanLyDoVaDocLaiDuoc(t *testing.T) {
	k := dung(t)
	r := k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(7), nil))
	canDat(t, r, 201)
	id := r.so(t, "training_lesson_id")
	duong := fmt.Sprintf("/training-lessons/%d", id)
	tuChoi(t, k.goi(t, "POST", duong+"/hiding", k.chu, map[string]any{"reason": "  "}), 400, "invalid_request", "reason")
	canDat(t, k.goi(t, "POST", duong+"/hiding", k.chu, map[string]any{"reason": "test-bỏ món"}), 200)
	tuChoi(t, k.goi(t, "POST", duong+"/hiding", k.chu, map[string]any{"reason": "test-lần hai"}), 409, "training_lesson_hidden", "")
	tuChoi(t, k.goi(t, "PUT", duong, k.chu, baiMau("", map[string]any{"version": 2})), 409, "training_lesson_hidden", "")
	tuChoi(t, k.goi(t, "POST", "/training-lessons/999999999/hiding", k.chu, map[string]any{"reason": "test"}), 404, "training_lesson_not_found", "")

	tim := func(path string) map[string]any {
		for _, x := range k.danhSach(t, path, "training_lessons") {
			if x["training_lesson_id"] == float64(id) {
				return x
			}
		}
		return nil
	}
	if tim("/training-lessons") != nil {
		t.Fatal("bài ẩn vẫn ở danh sách thường")
	}
	x := tim("/training-lessons?include_hidden=true")
	if x == nil || x["hidden_at"] == nil || x["hidden_by_person_id"] != float64(k.chu) || x["hidden_by_name"] != "test-chủ quán · "+t.Name() {
		t.Fatalf("bài ẩn không đọc lại được kèm ai ẩn: %v", x)
	}
	if n := k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'training_lesson' AND target_row = $1 AND reason = 'test-bỏ món'", id); n != 1 {
		t.Fatalf("lần ẩn để lại %d vết", n)
	}
}

func TestI056_DanhSachTheoThuTuPhan(t *testing.T) {
	k := dung(t)
	for i, phan := range []string{"di_giao", "canh", "chung"} {
		canDat(t, k.goi(t, "POST", "/training-lessons", k.chu, baiMau(dauBai(300+i), map[string]any{"section": phan})), 201)
	}
	thu := map[string]int{"chung": 0, "quay": 1, "trang_banh": 2, "gap_banh": 3, "canh": 4, "don_ban": 5, "di_giao": 6}
	truoc := 0
	for _, x := range k.danhSach(t, "/training-lessons", "training_lessons") {
		n := thu[x["section"].(string)]
		if n < truoc {
			t.Fatal("bài không theo thứ tự phần")
		}
		truoc = n
	}
}

// Pool nil: mọi lời từ chối hình phải xảy ra trước quyền và database.
func TestQC14_HinhBaiHocTruocQuyenVaDatabase(t *testing.T) {
	r := gin.New()
	daotao.Routes(r, daotao.NewService(nil, t.TempDir()))
	for _, c := range []struct{ method, path, body, field string }{
		{"GET", "/training-lessons?include_hidden=1", "", "include_hidden"},
		{"POST", "/training-lessons", "{}", "section"},
		{"PUT", "/training-lessons/0", "{}", "training_lesson_id"},
		{"PUT", "/training-lessons/1", `{"section":"chung"}`, "name"},
		{"POST", "/training-lessons/x/hiding", "{}", "training_lesson_id"},
		{"POST", "/training-lessons/1/hiding", "{}", "reason"},
	} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(c.method, c.path, strings.NewReader(c.body)))
		if w.Code != 400 || !strings.Contains(w.Body.String(), `"field":"`+c.field+`"`) {
			t.Fatalf("%s %s: muốn 400 field=%s, nhận %d %s", c.method, c.path, c.field, w.Code, w.Body.String())
		}
	}
}
