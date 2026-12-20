// Test ghi âm của ghi nhanh (QLN-08, ADR-167). Claude viết TRƯỚC khi có cửa ghi âm. Vế tầng 1 (một tệp mỗi ghi chú, khoá tệp
// đúng dạng, cỡ, vai ghi không sửa không xoá) ở db/tests/qln08_quick_note_recording.sql; ở đây là vế tầng 3.
//
// Hợp đồng Claude chốt trong test này (2026-12-20, trong khung ADR-167), cả hai đường lớp chu_quan:
//   - POST /quick-notes/{quick_note_id}/recording, multipart một trường file ⇒ 201 QuickNote (ghinhanh/ghi_am).
//     Thứ tự: hình (quick_note_id · file — 400 invalid_request; quá 10 MiB — 413 file_too_large) → quyền → ghi chú chưa ẩn
//     (404 quick_note_not_found) → chưa xong (409 quick_note_done) → chưa có ghi âm (409 quick_note_recording_exists) → ghi.
//     Loại tệp nhận bằng nội dung: EBML ⇒ webm, ftyp ⇒ m4a, OggS ⇒ ogg; khác ⇒ field file.
//   - GET /quick-notes/{quick_note_id}/recording ⇒ 200 tệp, Content-Type audio/webm · audio/mp4 · audio/ogg, Cache-Control
//     no-store. Ghi chú không có ⇒ 404 quick_note_not_found; đã xong, đã ẩn, chưa có ghi âm hay tệp mất ⇒ 404
//     quick_note_recording_missing.
//   - QuickNote thêm has_recording (boolean): có ghi âm và ghi chú chưa xong, chưa ẩn.
package ghinhanh_test

import (
	"bytes"
	"encoding/json"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"testing"

	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
)

// Đầu tệp thật của ba dạng điện thoại ghi ra (đủ để nhận loại bằng nội dung).
var (
	tepWebm = append([]byte{0x1A, 0x45, 0xDF, 0xA3, 0x9F, 0x42, 0x86, 0x81, 0x01}, bytes.Repeat([]byte{7}, 300)...)
	tepM4a  = append([]byte{0, 0, 0, 0x1C, 'f', 't', 'y', 'p', 'M', '4', 'A', ' '}, bytes.Repeat([]byte{5}, 300)...)
	tepOgg  = append([]byte("OggS\x00\x02"), bytes.Repeat([]byte{3}, 300)...)
)

func (k khung) taiLen(t *testing.T, ghi string, nguoi int64, tep []byte, coTep bool) traVe {
	t.Helper()
	var body bytes.Buffer
	form := multipart.NewWriter(&body)
	if coTep {
		f, _ := form.CreateFormFile("file", "ghi-am.bin")
		f.Write(tep)
	}
	form.Close()
	req, err := http.NewRequestWithContext(k.ctx, "POST", k.srv.URL+"/quick-notes/"+ghi+"/recording", &body)
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Content-Type", form.FormDataContentType())
	return k.gui(t, req, nguoi)
}

func (k khung) gui(t *testing.T, req *http.Request, nguoi int64) traVe {
	t.Helper()
	if nguoi != 0 {
		req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, nguoi)})
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	raw, _ := io.ReadAll(res.Body)
	out := traVe{status: res.StatusCode, raw: string(raw), body: map[string]any{}}
	_ = json.Unmarshal(raw, &out.body)
	out.body["__content_type"] = res.Header.Get("Content-Type")
	out.body["__cache"] = res.Header.Get("Cache-Control")
	t.Logf("%s %s ⇒ %d", req.Method, req.URL.Path, out.status)
	return out
}

func (k khung) nghe(t *testing.T, ghi string, nguoi int64) traVe {
	t.Helper()
	req, err := http.NewRequestWithContext(k.ctx, "GET", k.srv.URL+"/quick-notes/"+ghi+"/recording", nil)
	if err != nil {
		t.Fatal(err)
	}
	return k.gui(t, req, nguoi)
}

func (k khung) soTep(t *testing.T) int {
	t.Helper()
	ds, _ := filepath.Glob(filepath.Join(k.kho, "recordings", "quick-notes", "*"))
	return len(ds)
}

// Acceptance 1: người không phải chủ quán không tải lên, không nghe.
func TestQC14_GhiAmNguoiKhongPhaiChuQuanKhongTaiKhongNghe(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Ghi chú có tiếng")
	tuChoi(t, k.taiLen(t, ghi, k.nv, tepWebm, true), 403, "owner_only", "")
	tuChoi(t, k.taiLen(t, ghi, 0, tepWebm, true), 401, "unauthenticated", "")
	canDat(t, k.taiLen(t, ghi, k.chu, tepWebm, true), 201)
	tuChoi(t, k.nghe(t, ghi, k.nv), 403, "owner_only", "")
	tuChoi(t, k.nghe(t, ghi, 0), 401, "unauthenticated", "")
}

// Tải lên ba dạng, nghe lại đúng tệp và đúng loại; danh sách báo has_recording.
func TestQC14_GhiAmTaiLenRoiNgheDungTep(t *testing.T) {
	k := dung(t)
	for _, c := range []struct {
		ten  string
		tep  []byte
		loai string
	}{{"webm", tepWebm, "audio/webm"}, {"m4a", tepM4a, "audio/mp4"}, {"ogg", tepOgg, "audio/ogg"}} {
		t.Run(c.ten, func(t *testing.T) {
			ghi := k.them(t, "Ghi chú "+c.ten)
			r := k.taiLen(t, ghi, k.chu, c.tep, true)
			canDat(t, r, 201)
			if r.body["has_recording"] != true || r.body["quick_note_id"] == nil {
				t.Fatalf("tải lên không trả QuickNote có has_recording: %s", r.raw)
			}
			n := k.nghe(t, ghi, k.chu)
			canDat(t, n, 200)
			if n.raw != string(c.tep) || n.body["__content_type"] != c.loai || n.body["__cache"] != "no-store" {
				t.Fatalf("nghe sai tệp hay loại: %v %v", n.body["__content_type"], n.body["__cache"])
			}
		})
	}
	ds := k.goi(t, "GET", "/quick-notes", k.chu, nil)
	canDat(t, ds, 200)
	for _, x := range ds.body["notes"].([]any) {
		if m := x.(map[string]any); m["has_recording"] != true {
			t.Fatalf("danh sách không báo has_recording: %s", ds.raw)
		}
	}
	if k.soTep(t) != 3 {
		t.Fatalf("kho phải có ba tệp, có %d", k.soTep(t))
	}
}

// Acceptance 3: ghi chú đã xong hoặc đã ẩn không còn trả tệp; bỏ đánh dấu xong thì nghe lại được; tệp không bị xoá.
func TestQC14_GhiAmThoiPhatKhiXongHoacAn(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Gọi thợ sửa bếp ga")
	canDat(t, k.taiLen(t, ghi, k.chu, tepWebm, true), 201)

	xong := k.goi(t, "PUT", "/quick-notes/"+ghi+"/done", k.chu, map[string]any{"done": true})
	canDat(t, xong, 200)
	if xong.body["has_recording"] != false {
		t.Fatalf("ghi chú đã xong vẫn báo has_recording: %s", xong.raw)
	}
	tuChoi(t, k.nghe(t, ghi, k.chu), 404, "quick_note_recording_missing", "")
	tuChoi(t, k.taiLen(t, ghi, k.chu, tepOgg, true), 409, "quick_note_done", "")

	canDat(t, k.goi(t, "PUT", "/quick-notes/"+ghi+"/done", k.chu, map[string]any{"done": false}), 200)
	canDat(t, k.nghe(t, ghi, k.chu), 200)

	canDat(t, k.goi(t, "POST", "/quick-notes/"+ghi+"/hiding", k.chu, nil), 200)
	tuChoi(t, k.nghe(t, ghi, k.chu), 404, "quick_note_recording_missing", "")
	tuChoi(t, k.taiLen(t, ghi, k.chu, tepOgg, true), 404, "quick_note_not_found", "")
	if k.soTep(t) != 1 {
		t.Fatalf("tệp phải còn nguyên trong kho, có %d", k.soTep(t))
	}
}

// Mỗi ghi chú một ghi âm; lần thứ hai bị từ chối và không để lại tệp mồ côi.
func TestQC14_GhiAmMotTepMoiGhiChuKhongTepMoCoi(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Một ghi âm thôi")
	canDat(t, k.taiLen(t, ghi, k.chu, tepWebm, true), 201)
	tuChoi(t, k.taiLen(t, ghi, k.chu, tepM4a, true), 409, "quick_note_recording_exists", "")
	if k.soTep(t) != 1 {
		t.Fatalf("lần tải bị từ chối để lại tệp mồ côi: %d tệp", k.soTep(t))
	}
	tuChoi(t, k.taiLen(t, "999999999", k.chu, tepWebm, true), 404, "quick_note_not_found", "")
	if k.soTep(t) != 1 {
		t.Fatalf("ghi chú không có vẫn để lại tệp: %d tệp", k.soTep(t))
	}
}

// Acceptance 2 và hình: thiếu tệp, tệp lạ, tệp quá 10 MiB, mã sai; nghe ghi chú không có ghi âm, ghi chú không có, tệp mất.
func TestQC14_GhiAmTuChoiHinhVaThieuTep(t *testing.T) {
	k := dung(t)
	ghi := k.them(t, "Ghi chú thử hình")
	tuChoi(t, k.taiLen(t, ghi, k.chu, nil, false), 400, "invalid_request", "file")
	tuChoi(t, k.taiLen(t, ghi, k.chu, []byte{}, true), 400, "invalid_request", "file")
	tuChoi(t, k.taiLen(t, ghi, k.chu, []byte("đây là chữ, không phải tiếng"), true), 400, "invalid_request", "file")
	tuChoi(t, k.taiLen(t, ghi, k.chu, append(tepWebm, make([]byte, 10<<20)...), true), 413, "file_too_large", "")
	tuChoi(t, k.taiLen(t, "0", k.chu, tepWebm, true), 400, "invalid_request", "quick_note_id")
	if k.soTep(t) != 0 {
		t.Fatalf("lần tải sai hình để lại tệp: %d", k.soTep(t))
	}

	tuChoi(t, k.nghe(t, ghi, k.chu), 404, "quick_note_recording_missing", "")
	tuChoi(t, k.nghe(t, "999999999", k.chu), 404, "quick_note_not_found", "")
	tuChoi(t, k.nghe(t, "abc", k.chu), 400, "invalid_request", "quick_note_id")

	canDat(t, k.taiLen(t, ghi, k.chu, tepOgg, true), 201)
	ds, _ := filepath.Glob(filepath.Join(k.kho, "recordings", "quick-notes", "*"))
	for _, f := range ds {
		if err := os.Remove(f); err != nil {
			t.Fatal(err)
		}
	}
	tuChoi(t, k.nghe(t, ghi, k.chu), 404, "quick_note_recording_missing", "")
}
