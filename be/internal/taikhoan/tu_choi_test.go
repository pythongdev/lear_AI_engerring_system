// Test của từ chối có lý do và duyệt lại (T-583; ADR-183 điểm 10, I-033, I-018). Viết trước code.
package taikhoan_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"
)

const lyDoMau = "Nhầm người, không phải Lan"

func (k khung) tuChoi(t *testing.T, chu string, acc int64, body any) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/accounts/%d/rejection", acc), chu, body)
}

func (k khung) duyetLai(t *testing.T, chu string, acc int64, body map[string]any) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/accounts/%d/approval", acc), chu, body)
}

// yeuCau: một yêu cầu đăng ký bằng mật khẩu đang chờ duyệt.
func (k khung) yeuCau(t *testing.T, ten string) (user string, acc int64) {
	t.Helper()
	user = tenDangNhap(t, ten)
	dk := k.dangKy(t, user, user+"@quan.test", ten+" · "+t.Name(), "mat-khau-nv-1")
	muon(t, "đăng ký", dk, http.StatusCreated, "")
	return user, dk.so("account_id")
}

// dongTK đọc một dòng của GET /accounts.
func (k khung) dongTK(t *testing.T, chu string, acc int64) map[string]any {
	t.Helper()
	ds := k.goi(t, "GET", "/accounts", chu, nil)
	muon(t, "danh sách", ds, http.StatusOK, "")
	for _, d := range ds.body["accounts"].([]any) {
		if d := d.(map[string]any); int64(d["account_id"].(float64)) == acc {
			return d
		}
	}
	t.Fatalf("không thấy tài khoản %d", acc)
	return nil
}

// E1: lý do bắt buộc, gắn đúng ô, lưu cùng giao dịch và có vết.
func TestI033_TuChoiPhaiCoLyDo(t *testing.T) {
	k := dung(t)
	chuID, chu := k.chuQuan(t, "chu")
	_, acc := k.yeuCau(t, "la")
	for ten, body := range map[string]any{
		"thiếu ô":              map[string]any{},
		"null":                 map[string]any{"reason": nil},
		"rỗng":                 map[string]any{"reason": ""},
		"chỉ khoảng trắng":     map[string]any{"reason": " \n\t "},
		"501 chữ":              map[string]any{"reason": strings.Repeat("ữ", 501)},
		"sai kiểu":             map[string]any{"reason": 5},
		"ký tự rỗng trong chữ": map[string]any{"reason": "a\x00b"},
	} {
		ra := k.tuChoi(t, chu, acc, body)
		muon(t, ten, ra, http.StatusBadRequest, "invalid_request")
		if ra.chu("field") != "reason" {
			t.Fatalf("%s: lỗi phải gắn ô reason, có %q", ten, ra.chu("field"))
		}
	}
	muon(t, "không có thân", k.tuChoi(t, chu, acc, nil), http.StatusBadRequest, "invalid_request")
	if n := k.dem(t, `SELECT count(*) FROM shop.account WHERE id = $1 AND status = 'cho_duyet'`, acc); n != 1 {
		t.Fatal("thiếu lý do thì tài khoản vẫn chờ duyệt")
	}
	ra := k.tuChoi(t, chu, acc, map[string]any{"reason": "  " + lyDoMau + "  "})
	muon(t, "có lý do", ra, http.StatusOK, "")
	if ra.chu("status") != "tu_choi" {
		t.Fatal("muốn tu_choi")
	}
	if n := k.dem(t, `SELECT count(*) FROM shop.account a JOIN shop.record_revision r
	 ON r.target_table_code = 'account' AND r.target_row = a.id
	 WHERE a.id = $1 AND a.status = 'tu_choi' AND a.rejection_reason = $2 AND r.person_id = $3
	 AND r.reason = 'taikhoan/tu_choi' AND r.after_image ->> 'rejection_reason' = $2`, acc, lyDoMau, chuID); n != 1 {
		t.Fatal("lý do phải lưu đã gọt khoảng trắng và có đúng một vết mang tên chủ quán")
	}
	muon(t, "từ chối lần hai", k.tuChoi(t, chu, acc, map[string]any{"reason": "khác"}), http.StatusConflict, "account_not_pending")
	_, dai := k.yeuCau(t, "dai")
	muon(t, "đúng 500 chữ", k.tuChoi(t, chu, dai, map[string]any{"reason": strings.Repeat("ữ", 500)}), http.StatusOK, "")
}

// E2: duyệt lại như lần duyệt đầu; vào được bằng mật khẩu và bằng Google; lý do cũ chỉ còn trong vết.
func TestI033_DuyetLaiSauKhiTuChoi(t *testing.T) {
	k := dung(t)
	chuID, chu := k.chuQuan(t, "chu")
	conVet := func(acc int64) {
		t.Helper()
		if n := k.dem(t, `SELECT count(*) FROM shop.account a JOIN shop.record_revision r
		 ON r.target_table_code = 'account' AND r.target_row = a.id
		 WHERE a.id = $1 AND a.rejection_reason IS NULL AND r.person_id = $2 AND r.reason = 'taikhoan/duyet'
		 AND r.before_image ->> 'rejection_reason' = $3 AND r.after_image ->> 'rejection_reason' IS NULL`, acc, chuID, lyDoMau); n != 1 {
			t.Fatal("lý do cũ phải rời dòng tài khoản và còn đúng một lần trong vết duyệt")
		}
		if k.dongTK(t, chu, acc)["rejection_reason"] != nil {
			t.Fatal("danh sách không còn lý do sau khi duyệt lại")
		}
	}

	// Mật khẩu, tạo người mới. Luật chọn vai vẫn như lần duyệt đầu.
	user, acc := k.yeuCau(t, "matkhau")
	muon(t, "từ chối", k.tuChoi(t, chu, acc, map[string]any{"reason": lyDoMau}), http.StatusOK, "")
	muon(t, "vai owner", k.duyetLai(t, chu, acc, map[string]any{"role_code": "owner"}), http.StatusBadRequest, "invalid_request")
	muon(t, "gắn vào chủ quán", k.duyetLai(t, chu, acc, map[string]any{"role_code": "quay", "person_id": chuID}), http.StatusConflict, "account_person_is_owner")
	if k.dongTK(t, chu, acc)["rejection_reason"] != lyDoMau {
		t.Fatal("duyệt lại không thành thì lý do còn nguyên")
	}
	d := k.duyetLai(t, chu, acc, map[string]any{"role_code": "gap_banh"})
	muon(t, "duyệt lại", d, http.StatusOK, "")
	vao := k.dangNhap(t, user, "mat-khau-nv-1", false)
	if vao.status != http.StatusCreated || vao.chu("role_code") != "gap_banh" || vao.so("person_id") != d.so("person_id") {
		t.Fatalf("vào bằng mật khẩu sau duyệt lại: %d %v", vao.status, vao.body)
	}
	conVet(acc)

	// Google, nối người có sẵn.
	token, sub, _ := theGoogle(t, "google")
	muon(t, "Google lạ", k.bamGoogle(t, token, false), http.StatusAccepted, "")
	acc = k.giu(t, sub)
	muon(t, "từ chối", k.tuChoi(t, chu, acc, map[string]any{"reason": lyDoMau}), http.StatusOK, "")
	var nguoi int64
	if err := k.owner.QueryRow(k.ctx, "INSERT INTO shop.person (display_name) VALUES ($1) RETURNING id", "Có sẵn · "+t.Name()).Scan(&nguoi); err != nil {
		t.Fatal(err)
	}
	muon(t, "duyệt lại nối người", k.duyetLai(t, chu, acc, map[string]any{"role_code": "quay", "person_id": nguoi}), http.StatusOK, "")
	vao = k.bamGoogle(t, token, false)
	if vao.status != http.StatusCreated || vao.so("person_id") != nguoi {
		t.Fatalf("vào bằng Google sau duyệt lại: %d %v", vao.status, vao.body)
	}
	conVet(acc)

	// Dòng bị từ chối từ trước khi có cột: không lý do, duyệt lại vẫn được.
	user, acc = k.yeuCau(t, "cu")
	if _, err := k.owner.Exec(k.ctx, `WITH khai AS (SELECT set_config('shop.actor_person_id', $2::bigint::text, true), set_config('shop.revision_reason', 'dòng cũ', true))
	 UPDATE shop.account SET status = 'tu_choi', decided_at = now(), decided_by_person_id = $2 FROM khai WHERE id = $1`, acc, chuID); err != nil {
		t.Fatal(err)
	}
	if v, co := k.dongTK(t, chu, acc)["rejection_reason"]; !co || v != nil {
		t.Fatal("dòng cũ phải trả rejection_reason null")
	}
	muon(t, "duyệt lại dòng cũ", k.duyetLai(t, chu, acc, map[string]any{"role_code": "quay"}), http.StatusOK, "")
	muon(t, "vào sau duyệt lại dòng cũ", k.dangNhap(t, user, "mat-khau-nv-1", false), http.StatusCreated, "")
}

// E3: mất lối vào thì không duyệt lại; tài khoản đang dùng hay đang khoá vẫn không duyệt được.
func TestI033_DuyetLaiCanLoiVaoVaDungTrangThai(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, that := k.nhanVien(t, chu, "nv")
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie
	token, sub, _ := theGoogle(t, "lo")
	muon(t, "lỡ bấm Google", k.bamGoogle(t, token, false), http.StatusAccepted, "")
	thua := k.giu(t, sub)
	muon(t, "từ chối", k.tuChoi(t, chu, thua, map[string]any{"reason": lyDoMau}), http.StatusOK, "")
	muon(t, "tự gắn", k.ganGoogle(t, phien, token, "mat-khau-nv-1"), http.StatusOK, "")
	muon(t, "duyệt lại khi hết lối vào", k.quyet(t, chu, thua, "approval"), http.StatusConflict, "account_no_login_way")
	if d := k.dongTK(t, chu, thua); d["status"] != "tu_choi" || d["rejection_reason"] != lyDoMau {
		t.Fatalf("vẫn bị từ chối, còn lý do; có %v", d)
	}
	muon(t, "duyệt tài khoản hoạt động", k.quyet(t, chu, that, "approval"), http.StatusConflict, "account_not_pending")
	muon(t, "khoá", k.quyet(t, chu, that, "lock"), http.StatusOK, "")
	muon(t, "duyệt tài khoản đang khoá", k.quyet(t, chu, that, "approval"), http.StatusConflict, "account_not_pending")
	muon(t, "từ chối tài khoản đang khoá", k.quyet(t, chu, that, "rejection"), http.StatusConflict, "account_not_pending")
}

// E4: tranh nhau ở database.
func TestI033_DuyetLaiCungLuc(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	user, acc := k.yeuCau(t, "doi")
	muon(t, "từ chối", k.quyet(t, chu, acc, "rejection"), http.StatusOK, "")
	nguoiTruoc := k.dem(t, "SELECT count(*) FROM shop.person")
	duyet := func() traVe { return k.quyet(t, chu, acc, "approval") }
	ra := k.xepHang(t, khoaTaiKhoan, []any{acc}, duyet, duyet)
	muon(t, "duyệt lại lần một", ra[0], http.StatusOK, "")
	muon(t, "duyệt lại lần hai", ra[1], http.StatusConflict, "account_not_pending")
	if n := k.dem(t, "SELECT count(*) FROM shop.person"); n != nguoiTruoc+1 {
		t.Fatal("chỉ một người mới được tạo")
	}
	muon(t, "vào được", k.dangNhap(t, user, "mat-khau-nv-1", false), http.StatusCreated, "")

	dungCanh := func(ten string) (phien, token, sub string, that, thua int64) {
		nv, that := k.nhanVien(t, chu, ten)
		token, sub, _ = theGoogle(t, ten)
		muon(t, "lỡ bấm", k.bamGoogle(t, token, false), http.StatusAccepted, "")
		thua = k.giu(t, sub)
		muon(t, "từ chối", k.quyet(t, chu, thua, "rejection"), http.StatusOK, "")
		return k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie, token, sub, that, thua
	}
	phien, token, sub, _, thua := dungCanh("duyettruoc")
	ra = k.xepHang(t, khoaTaiKhoan, []any{thua},
		func() traVe { return k.quyet(t, chu, thua, "approval") },
		func() traVe { return k.ganGoogle(t, phien, token, "mat-khau-nv-1") })
	muon(t, "duyệt lại trước", ra[0], http.StatusOK, "")
	muon(t, "gắn sau lần duyệt lại", ra[1], http.StatusConflict, "google_identity_taken")
	if k.giu(t, sub) != thua {
		t.Fatal("Google ở lại tài khoản vừa duyệt lại")
	}
	phien, token, sub, that, thua := dungCanh("gantruoc")
	ra = k.xepHang(t, khoaTaiKhoan, []any{thua},
		func() traVe { return k.ganGoogle(t, phien, token, "mat-khau-nv-1") },
		func() traVe { return k.quyet(t, chu, thua, "approval") })
	muon(t, "gắn trước", ra[0], http.StatusOK, "")
	muon(t, "duyệt lại sau lần gắn", ra[1], http.StatusConflict, "account_no_login_way")
	if k.giu(t, sub) != that {
		t.Fatal("Google ở tài khoản thật")
	}
	// Chủ quán vừa là người duyệt vừa là người gắn: hai cửa cùng khoá dòng của chủ quán trước nên không ngược chiều.
	_, token, _, _, thua = dungCanh("chugan")
	chuAcc := k.dem(t, `SELECT account_id FROM shop.login_session WHERE token_hash = sha256(convert_to($1, 'UTF8'))`, chu)
	duyetRa, ganRa := k.chenNgang(t, chuAcc,
		func() traVe { return k.quyet(t, chu, thua, "approval") },
		func() traVe { return k.ganGoogle(t, chu, token, "mat-khau-chu-quan") })
	if duyetRa.status == http.StatusOK {
		muon(t, "chủ quán gắn sau", ganRa, http.StatusConflict, "google_identity_taken")
	} else {
		muon(t, "chủ quán gắn trước", ganRa, http.StatusOK, "")
		muon(t, "duyệt lại sau", duyetRa, http.StatusConflict, "account_no_login_way")
	}
	if n := k.dem(t, `SELECT count(*) FROM (SELECT google_sub_code FROM shop.account_google_identity
	 WHERE released_at IS NULL GROUP BY google_sub_code HAVING count(*) > 1) x`); n != 0 {
		t.Fatal("một Google không được ở hai tài khoản")
	}
}

// E5: chỉ chủ quán đọc được lý do.
func TestI033_LyDoTuChoiChiChuQuanDoc(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, _ := k.nhanVien(t, chu, "nv")
	user, acc := k.yeuCau(t, "matkhau")
	token, sub, _ := theGoogle(t, "google")
	muon(t, "Google lạ", k.bamGoogle(t, token, false), http.StatusAccepted, "")
	accGoogle := k.giu(t, sub)
	khongLo := func(viec string, ra traVe) {
		t.Helper()
		b, _ := json.Marshal(ra.body)
		if strings.Contains(string(b), lyDoMau) || strings.Contains(string(b), "rejection_reason") {
			t.Fatalf("%s để lộ lý do: %s", viec, b)
		}
	}
	for _, id := range []int64{acc, accGoogle} {
		ra := k.tuChoi(t, chu, id, map[string]any{"reason": lyDoMau})
		muon(t, "từ chối", ra, http.StatusOK, "")
		khongLo("cửa từ chối", ra)
	}
	ra := k.bamGoogle(t, token, false)
	muon(t, "bấm Google khi bị từ chối", ra, http.StatusConflict, "account_not_active")
	khongLo("cửa Google", ra)
	ra = k.dangNhap(t, user, "mat-khau-nv-1", false)
	muon(t, "mật khẩu khi bị từ chối", ra, http.StatusUnauthorized, "login_failed")
	khongLo("cửa mật khẩu", ra)
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie
	ra = k.goi(t, "GET", "/accounts?status=tu_choi", phien, nil)
	muon(t, "người làm đọc danh sách", ra, http.StatusForbidden, "owner_only")
	khongLo("danh sách với người làm", ra)
	muon(t, "người làm từ chối", k.tuChoi(t, phien, acc, map[string]any{"reason": "x"}), http.StatusForbidden, "owner_only")
	muon(t, "chưa đăng nhập từ chối", k.tuChoi(t, "", acc, map[string]any{"reason": "x"}), http.StatusUnauthorized, "unauthenticated")
	if k.dongTK(t, chu, acc)["rejection_reason"] != lyDoMau {
		t.Fatal("chủ quán đọc được lý do ở danh sách")
	}
}
