// Test của các cửa Google cho người làm (T-567; ADR-183, I-033, I-018, YC-15). Mỗi ca đi qua HTTP và PostgreSQL thật;
// chỉ bộ kiểm chữ ký Google là giả — bản thật có test riêng ở internal/google.
package taikhoan_test

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

// googleGia đọc danh tính từ chính chuỗi credential: "sub|email|tên". Chuỗi khác khuôn là token hỏng.
type googleGia struct{}

func (googleGia) Verify(_ context.Context, credential string) (google.Claims, error) {
	p := strings.Split(credential, "|")
	if len(p) != 3 {
		return google.Claims{}, errors.New("token hỏng")
	}
	return google.Claims{Sub: p[0], Email: p[1], Name: p[2]}, nil
}

// theGoogle là một người dùng Google mới: token, sub và Gmail đều chưa ai dùng.
func theGoogle(t *testing.T, ten string) (token, sub, email string) {
	sub = "sub." + tenDangNhap(t, ten)
	email = sub + "@gmail.com"
	return sub + "|" + email + "|" + ten, sub, email
}

func (k khung) bamGoogle(t *testing.T, token string, taiQuay bool) traVe {
	t.Helper()
	return k.goi(t, "POST", "/sessions/google", "", map[string]any{"credential": token, "tai_quay": taiQuay})
}
func (k khung) ganGoogle(t *testing.T, phien, token, matKhau string) traVe {
	t.Helper()
	return k.goi(t, "POST", "/accounts/current/google-link", phien, map[string]any{"credential": token, "current_password": matKhau})
}
func (k khung) goGoogle(t *testing.T, phien, matKhau string) traVe {
	t.Helper()
	return k.goi(t, "POST", "/accounts/current/google-link/release", phien, map[string]any{"current_password": matKhau})
}
func (k khung) goGoogleHo(t *testing.T, chu string, acc int64) traVe {
	t.Helper()
	return k.goi(t, "POST", fmt.Sprintf("/accounts/%d/google-link/release", acc), chu, nil)
}
func (k khung) quyet(t *testing.T, chu string, acc int64, viec string) traVe {
	t.Helper()
	var than any
	if viec == "approval" {
		than = map[string]any{"role_code": "quay"}
	}
	if viec == "rejection" {
		than = map[string]any{"reason": "không phải người của quán"}
	}
	return k.goi(t, "POST", fmt.Sprintf("/accounts/%d/%s", acc, viec), chu, than)
}

func (k khung) dem(t *testing.T, sql string, args ...any) (n int64) {
	t.Helper()
	if err := k.owner.QueryRow(k.ctx, sql, args...).Scan(&n); err != nil {
		t.Fatal(err)
	}
	return n
}

// giu trả tài khoản đang giữ sub, 0 khi không ai giữ.
func (k khung) giu(t *testing.T, sub string) int64 {
	t.Helper()
	return k.dem(t, `SELECT coalesce(max(account_id), 0) FROM shop.account_google_identity
	 WHERE google_sub_code = $1 AND released_at IS NULL`, sub)
}

func muon(t *testing.T, viec string, ra traVe, status int, ma apierr.Code) {
	t.Helper()
	if ra.status != status || ra.ma() != ma {
		t.Fatalf("%s: muốn %d %q, có %d %q", viec, status, ma, ra.status, ra.ma())
	}
	if ma != "" && ra.cookie != "" {
		t.Fatalf("%s: bị từ chối mà vẫn đặt cookie", viec)
	}
}

// googleDaDuyet: bấm Google lạ rồi chủ quán duyệt vai quầy ⇒ tài khoản hoạt động, không mật khẩu.
func (k khung) googleDaDuyet(t *testing.T, chu, ten string) (token, sub string, acc int64) {
	t.Helper()
	token, sub, _ = theGoogle(t, ten)
	muon(t, "bấm Google lạ", k.bamGoogle(t, token, false), http.StatusAccepted, "")
	acc = k.giu(t, sub)
	muon(t, "duyệt", k.quyet(t, chu, acc, "approval"), http.StatusOK, "")
	return token, sub, acc
}

// xepHang giữ khoá dòng một tài khoản, cho từng lời gọi vào xếp hàng đúng thứ tự, rồi thả ra và trả kết quả theo thứ tự.
func (k khung) xepHang(t *testing.T, khoa string, args []any, viec ...func() traVe) []traVe {
	t.Helper()
	mo := func() *pgx.Conn {
		c, err := pgx.Connect(k.ctx, testhelper.OwnerDSN(t))
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { c.Close(context.Background()) })
		return c
	}
	giu, xem := mo(), mo()
	if _, err := giu.Exec(k.ctx, "BEGIN"); err != nil {
		t.Fatal(err)
	}
	if _, err := giu.Exec(k.ctx, khoa, args...); err != nil {
		t.Fatal(err)
	}
	ra := make([]traVe, len(viec))
	xong := make(chan struct{}, len(viec))
	for i, lam := range viec {
		go func() {
			defer func() { xong <- struct{}{} }()
			ra[i] = lam()
		}()
		for han := time.Now().Add(4 * time.Second); ; time.Sleep(10 * time.Millisecond) {
			var cho int
			if err := xem.QueryRow(k.ctx, `SELECT count(*) FROM pg_stat_activity
			 WHERE datname = current_database() AND wait_event_type = 'Lock'`).Scan(&cho); err != nil {
				t.Fatal(err)
			}
			if cho > i {
				break
			}
			if time.Now().After(han) {
				t.Fatalf("lời gọi thứ %d không xếp hàng chờ khoá", i+1)
			}
		}
	}
	if _, err := giu.Exec(k.ctx, "COMMIT"); err != nil {
		t.Fatal(err)
	}
	for range viec {
		<-xong
	}
	return ra
}

const khoaTaiKhoan = "SELECT 1 FROM shop.account WHERE id = $1 FOR UPDATE"

// C1, C13: Google lạ là một yêu cầu, không phải một lần vào.
func TestI033_GoogleLaThanhYeuCauChoDuyet(t *testing.T) {
	k := dung(t)
	token, sub, email := theGoogle(t, "la")
	truc := k.dem(t, "SELECT count(*) FROM shop.counter_duty")
	ra := k.bamGoogle(t, token, true)
	if ra.status != http.StatusAccepted || ra.chu("status") != "cho_duyet" || ra.cookie != "" {
		t.Fatalf("Google lạ: muốn 202 cho_duyet, không cookie; có %d %v", ra.status, ra.body)
	}
	acc := k.giu(t, sub)
	if n := k.dem(t, `SELECT count(*) FROM shop.account WHERE id = $1 AND email = $2 AND status = 'cho_duyet'
	 AND person_id IS NULL AND requested_display_name = 'la'`, acc, email); n != 1 {
		t.Fatal("muốn một tài khoản chờ duyệt mang tên và Gmail của token, chưa có person")
	}
	if n := k.dem(t, `SELECT (SELECT count(*) FROM shop.login_session WHERE account_id = $1)
	 + (SELECT count(*) FROM shop.account_password WHERE account_id = $1)
	 + (SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'account' AND target_row = $1)`, acc); n != 0 {
		t.Fatal("yêu cầu mới không có phiên, mật khẩu hay vết sửa")
	}
	if n := k.dem(t, "SELECT count(*) FROM shop.counter_duty"); n != truc {
		t.Fatal("tai_quay của Google lạ không được mở trực quầy")
	}
	muon(t, "bấm lại khi đang chờ", k.bamGoogle(t, token, true), http.StatusConflict, "account_pending")

	_, sub, email = theGoogle(t, "rong")
	muon(t, "tên rỗng, Gmail chữ hoa", k.bamGoogle(t, sub+"|"+strings.ToUpper(email)+"|  ", false), http.StatusAccepted, "")
	if n := k.dem(t, `SELECT count(*) FROM shop.account WHERE id = $1 AND email = $2
	 AND requested_display_name = split_part($2, '@', 1)`, k.giu(t, sub), email); n != 1 {
		t.Fatal("tên rỗng lấy phần trước @; Gmail lưu chữ thường")
	}
	_, sub, email = theGoogle(t, "dai")
	muon(t, "tên 101 ký tự", k.bamGoogle(t, sub+"|"+email+"|"+strings.Repeat("ạ", 101), false), http.StatusAccepted, "")
	if n := k.dem(t, "SELECT char_length(requested_display_name) FROM shop.account WHERE id = $1", k.giu(t, sub)); n != 100 {
		t.Fatalf("tên dài cắt còn 100 ký tự, có %d", n)
	}
	muon(t, "token hỏng", k.bamGoogle(t, "hong", false), http.StatusUnauthorized, "google_token_invalid")
	muon(t, "token không có Gmail", k.bamGoogle(t, "sub.khong-thu."+sub+"||X", false), http.StatusUnauthorized, "google_token_invalid")
}

// C1, C9: hai lời gọi cùng lúc va nhau ở database, cả hai vẫn nhận "đã gửi yêu cầu".
func TestI033_HaiLanBamGoogleLaCungLucRaMotYeuCau(t *testing.T) {
	k := dung(t)
	token, sub, email := theGoogle(t, "doi")
	bam := func() traVe { return k.bamGoogle(t, token, false) }
	ra := k.xepHang(t, "LOCK TABLE shop.account IN SHARE ROW EXCLUSIVE MODE", nil, bam, bam)
	muon(t, "lần bấm thứ nhất", ra[0], http.StatusAccepted, "")
	muon(t, "lần bấm thứ hai", ra[1], http.StatusAccepted, "")
	if n := k.dem(t, "SELECT count(*) FROM shop.account WHERE email = $1", email); n != 1 {
		t.Fatalf("muốn một tài khoản, có %d", n)
	}
	if n := k.dem(t, "SELECT count(*) FROM shop.account_google_identity WHERE google_sub_code = $1", sub); n != 1 {
		t.Fatalf("muốn một liên kết, có %d", n)
	}
}

// C2, C11: duyệt xong vào được bằng Google dù không có mật khẩu.
func TestI033_DuyetXongVaoBangGoogleKhongCanMatKhau(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	token, _, acc := k.googleDaDuyet(t, chu, "duyet")
	vao := k.bamGoogle(t, token, false)
	if vao.status != http.StatusCreated || vao.cookie == "" || vao.chu("role_code") != "quay" ||
		vao.body["must_change_password"] != false || vao.body["google_linked"] != true || vao.so("counter_duty_id") != 0 {
		t.Fatalf("vào bằng Google sau duyệt: %d %v", vao.status, vao.body)
	}
	toi := k.goi(t, "GET", "/sessions/current", vao.cookie, nil)
	if toi.status != http.StatusOK || toi.so("person_id") != vao.so("person_id") || toi.body["google_linked"] != true {
		t.Fatal("đọc phiên của tài khoản không mật khẩu: muốn 200 đúng người")
	}
	muon(t, "đổi mật khẩu khi chưa có mật khẩu", k.goi(t, "POST", "/accounts/current/password", vao.cookie, map[string]any{
		"current_password": "khong-co-gi", "new_password": "mat-khau-moi-1"}), http.StatusConflict, "password_not_set")
	khac, _, _ := theGoogle(t, "khac")
	muon(t, "tự gắn khi chưa có mật khẩu", k.ganGoogle(t, vao.cookie, khac, "khong-co-gi"), http.StatusConflict, "password_not_set")
	muon(t, "tự gỡ khi chưa có mật khẩu", k.goGoogle(t, vao.cookie, "khong-co-gi"), http.StatusConflict, "google_last_login_way")
	muon(t, "chủ quán gỡ khi chưa có mật khẩu", k.goGoogleHo(t, chu, acc), http.StatusConflict, "google_last_login_way")
	if ra := k.goi(t, "GET", "/sessions/current", vao.cookie, nil); ra.status != http.StatusOK {
		t.Fatal("bị từ chối gỡ thì phiên phải còn")
	}
}

// C3: ba trạng thái không vào được, và khoá thì phiên Google rơi ra.
func TestI033_GoogleCuaTaiKhoanKhongHoatDongBiTuChoi(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	token, sub, _ := theGoogle(t, "tuchoi")
	muon(t, "Google lạ", k.bamGoogle(t, token, false), http.StatusAccepted, "")
	acc := k.giu(t, sub)
	muon(t, "từ chối", k.quyet(t, chu, acc, "rejection"), http.StatusOK, "")
	muon(t, "bấm sau khi bị từ chối", k.bamGoogle(t, token, false), http.StatusConflict, "account_not_active")

	token, _, bi := k.googleDaDuyet(t, chu, "bikhoa")
	phien := k.bamGoogle(t, token, false).cookie
	muon(t, "khoá", k.quyet(t, chu, bi, "lock"), http.StatusOK, "")
	muon(t, "phiên Google sau khi khoá", k.goi(t, "GET", "/sessions/current", phien, nil), http.StatusUnauthorized, "unauthenticated")
	muon(t, "bấm khi bị khoá", k.bamGoogle(t, token, true), http.StatusConflict, "account_not_active")
	if n := k.dem(t, "SELECT count(*) FROM shop.login_session WHERE account_id = ANY($1) AND ended_at IS NULL", []int64{acc, bi}); n != 0 {
		t.Fatal("không phiên nào được mở")
	}
	if n := k.dem(t, `SELECT count(*) FROM shop.customer_google_identity`); n != 0 {
		t.Fatal("cửa người làm không được chạm không gian khách")
	}
}

// C4: Gmail trùng không tự nối.
func TestI033_GmailTrungKhongTuNoi(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, _ := k.nhanVien(t, chu, "nv")
	_, sub, _ := theGoogle(t, "trung")
	truoc := k.dem(t, "SELECT count(*) FROM shop.account")
	muon(t, "Gmail trùng", k.bamGoogle(t, sub+"|"+strings.ToUpper(nv)+"@Quan.Test|X", true), http.StatusConflict, "email_taken")
	if k.giu(t, sub) != 0 || k.dem(t, "SELECT count(*) FROM shop.account") != truoc {
		t.Fatal("bị từ chối thì không để lại dòng nào")
	}
}

// C5: tự gắn.
func TestI033_TuGanGoogleCanDungMatKhau(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, acc := k.nhanVien(t, chu, "nv")
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false)
	if phien.body["google_linked"] != false {
		t.Fatal("chưa gắn Google")
	}
	token, sub, _ := theGoogle(t, "toi")
	muon(t, "chưa đăng nhập", k.ganGoogle(t, "", token, "mat-khau-nv-1"), http.StatusUnauthorized, "unauthenticated")
	muon(t, "sai mật khẩu", k.ganGoogle(t, phien.cookie, token, "sai-mat-khau"), http.StatusUnauthorized, "invalid_credentials")
	muon(t, "token hỏng", k.ganGoogle(t, phien.cookie, "hong", "mat-khau-nv-1"), http.StatusUnauthorized, "google_token_invalid")
	if k.giu(t, sub) != 0 {
		t.Fatal("bị từ chối thì chưa gắn")
	}
	muon(t, "đúng mật khẩu", k.ganGoogle(t, phien.cookie, token, "mat-khau-nv-1"), http.StatusOK, "")
	muon(t, "gắn lại đúng Google cũ", k.ganGoogle(t, phien.cookie, token, "mat-khau-nv-1"), http.StatusOK, "")
	if k.giu(t, sub) != acc || k.dem(t, "SELECT count(*) FROM shop.account_google_identity WHERE account_id = $1", acc) != 1 {
		t.Fatal("muốn đúng một dòng liên kết")
	}
	if n := k.dem(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code = 'account' AND target_row = $1
	 AND person_id = $2 AND reason = 'taikhoan/gan_google'`, acc, phien.so("person_id")); n != 1 {
		t.Fatal("gắn vào tài khoản đã có để lại một vết mang tên chính chủ (I-018)")
	}
	khac, _, _ := theGoogle(t, "khac")
	muon(t, "đã có Google khác", k.ganGoogle(t, phien.cookie, khac, "mat-khau-nv-1"), http.StatusConflict, "google_identity_taken")
	muon(t, "Google của người khác", k.ganGoogle(t, chu, token, "mat-khau-chu-quan"), http.StatusConflict, "google_identity_taken")
	muon(t, "khoá người giữ", k.quyet(t, chu, acc, "lock"), http.StatusOK, "")
	muon(t, "Google của tài khoản đang khoá", k.ganGoogle(t, chu, token, "mat-khau-chu-quan"), http.StatusConflict, "google_identity_taken")
	cua, _, _ := theGoogle(t, "cuachu")
	muon(t, "chủ quán tự gắn", k.ganGoogle(t, chu, cua, "mat-khau-chu-quan"), http.StatusOK, "")
	if ra := k.bamGoogle(t, cua, false); ra.status != http.StatusCreated || ra.body["is_owner"] != true {
		t.Fatal("chủ quán vào bằng Google vừa gắn")
	}
	var thay bool
	ds := k.goi(t, "GET", "/accounts?status=khoa", chu, nil)
	for _, d := range ds.body["accounts"].([]any) {
		if d := d.(map[string]any); int64(d["account_id"].(float64)) == acc {
			thay = d["google_linked"] == true
		}
	}
	if !thay {
		t.Fatal("danh sách tài khoản phải nói tài khoản nào đã gắn Google")
	}
}

// C6: tai_quay bằng Google đi cùng logic với mật khẩu.
func TestYC15_GoogleTaiQuayKhepNguoiTruocMoNguoiNay(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	a, _ := k.nhanVien(t, chu, "a")
	token, _, _ := k.googleDaDuyet(t, chu, "b")
	va := k.dangNhap(t, a, "mat-khau-nv-1", true)
	vb := k.bamGoogle(t, token, true)
	if vb.status != http.StatusCreated || vb.so("counter_duty_id") == 0 {
		t.Fatal("vào quầy bằng Google: muốn 201 kèm counter_duty_id")
	}
	if n := k.dem(t, `SELECT count(*) FROM shop.counter_duty x JOIN shop.counter_duty y ON y.started_at = x.ended_at
	 WHERE x.id = $1 AND y.id = $2 AND y.person_id = $3 AND y.ended_at IS NULL`,
		va.so("counter_duty_id"), vb.so("counter_duty_id"), vb.so("person_id")); n != 1 {
		t.Fatal("C36: giờ người trước ra phải đúng bằng giờ người này vào")
	}
}

// C7: mật khẩu tạm vẫn phải đổi dù vào bằng Google.
func TestI033_MatKhauTamVanPhaiDoiKhiVaoBangGoogle(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	token, _, acc := k.googleDaDuyet(t, chu, "tam")
	muon(t, "khoá", k.quyet(t, chu, acc, "lock"), http.StatusOK, "")
	muon(t, "mở lại", k.goi(t, "POST", fmt.Sprintf("/accounts/%d/unlock", acc), chu,
		map[string]any{"temporary_password": "tam-thoi-123"}), http.StatusOK, "")
	if ra := k.bamGoogle(t, token, false); ra.status != http.StatusCreated || ra.body["must_change_password"] != true {
		t.Fatal("đang có mật khẩu tạm: muốn must_change_password=true")
	}
}

// C10: người đã có tài khoản mà lỡ bấm Google trước vẫn gắn được; yêu cầu mất Google không duyệt được nữa.
func TestI033_TuGanNhaKhoiYeuCauThua(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	for _, viec := range []string{"", "rejection"} {
		nv, acc := k.nhanVien(t, chu, "nv")
		phien := k.dangNhap(t, nv, "mat-khau-nv-1", false)
		token, sub, _ := theGoogle(t, "lo")
		muon(t, "lỡ bấm trước", k.bamGoogle(t, token, false), http.StatusAccepted, "")
		thua := k.giu(t, sub)
		if viec != "" {
			muon(t, viec, k.quyet(t, chu, thua, viec), http.StatusOK, "")
		}
		muon(t, "tự gắn", k.ganGoogle(t, phien.cookie, token, "mat-khau-nv-1"), http.StatusOK, "")
		if k.giu(t, sub) != acc {
			t.Fatal("Google phải chuyển về tài khoản thật")
		}
		if n := k.dem(t, `SELECT count(*) FROM shop.record_revision r JOIN shop.account_google_identity g ON g.id = r.target_row
		 WHERE r.target_table_code = 'account_google_identity' AND g.account_id = $1 AND r.person_id = $2`, thua, phien.so("person_id")); n != 1 {
			t.Fatal("lần nhả phải có vết mang tên chính chủ")
		}
		if viec == "" {
			muon(t, "duyệt yêu cầu đã mất Google", k.quyet(t, chu, thua, "approval"), http.StatusConflict, "account_no_login_way")
			muon(t, "từ chối yêu cầu ấy vẫn được", k.quyet(t, chu, thua, "rejection"), http.StatusOK, "")
		}
	}
}

// C12: bộ đếm sai mật khẩu là một, dù sai ở cửa nào.
func TestI033_SaiMatKhauKhiTuGanDemChungVoiDangNhap(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, _ := k.nhanVien(t, chu, "nv")
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie
	token, _, _ := theGoogle(t, "dem")
	for range 3 {
		muon(t, "gắn sai mật khẩu", k.ganGoogle(t, phien, token, "sai-mat-khau"), http.StatusUnauthorized, "invalid_credentials")
	}
	muon(t, "gỡ sai mật khẩu", k.goGoogle(t, phien, "sai-mat-khau"), http.StatusUnauthorized, "invalid_credentials")
	muon(t, "đăng nhập sai", k.dangNhap(t, nv, "sai-mat-khau", false), http.StatusUnauthorized, "login_failed")
	muon(t, "gắn đúng sau năm lần sai", k.ganGoogle(t, phien, token, "mat-khau-nv-1"), http.StatusTooManyRequests, "login_temporarily_blocked")
	muon(t, "đăng nhập đúng sau năm lần sai", k.dangNhap(t, nv, "mat-khau-nv-1", false), http.StatusTooManyRequests, "login_temporarily_blocked")
}

// C16: gỡ Google.
func TestI033_GoGoogleKetThucMoiPhien(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, acc := k.nhanVien(t, chu, "nv")
	nguoiKhac, _ := k.nhanVien(t, chu, "khac")
	token, sub, _ := theGoogle(t, "go")
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false)
	muon(t, "chưa gắn mà gỡ", k.goGoogle(t, phien.cookie, "mat-khau-nv-1"), http.StatusConflict, "google_not_linked")
	muon(t, "chủ quán gỡ khi chưa gắn", k.goGoogleHo(t, chu, acc), http.StatusConflict, "google_not_linked")
	muon(t, "gắn", k.ganGoogle(t, phien.cookie, token, "mat-khau-nv-1"), http.StatusOK, "")
	bangGoogle := k.bamGoogle(t, token, true)
	muon(t, "gỡ sai mật khẩu", k.goGoogle(t, phien.cookie, "sai-mat-khau"), http.StatusUnauthorized, "invalid_credentials")
	muon(t, "chưa đăng nhập", k.goGoogle(t, "", "mat-khau-nv-1"), http.StatusUnauthorized, "unauthenticated")
	la := k.dangNhap(t, nguoiKhac, "mat-khau-nv-1", false).cookie
	muon(t, "người làm khác gỡ hộ", k.goGoogleHo(t, la, acc), http.StatusForbidden, "owner_only")
	if k.giu(t, sub) != acc {
		t.Fatal("bị từ chối thì Google phải còn nguyên")
	}
	muon(t, "chính chủ gỡ", k.goGoogle(t, phien.cookie, "mat-khau-nv-1"), http.StatusOK, "")
	for _, p := range []string{phien.cookie, bangGoogle.cookie} {
		muon(t, "phiên cũ sau khi gỡ", k.goi(t, "GET", "/sessions/current", p, nil), http.StatusUnauthorized, "unauthenticated")
	}
	if n := k.dem(t, "SELECT count(*) FROM shop.login_session WHERE account_id = $1 AND end_reason IS DISTINCT FROM 'go_google'", acc); n != 0 {
		t.Fatal("mọi phiên phải kết thúc với lý do go_google")
	}
	// Như đổi mật khẩu: khoảng trực quầy không khép theo phiên.
	if n := k.dem(t, "SELECT count(*) FROM shop.counter_duty WHERE id = $1 AND ended_at IS NULL", bangGoogle.so("counter_duty_id")); n != 1 {
		t.Fatal("gỡ Google không khép khoảng trực, như đổi mật khẩu")
	}
	if n := k.dem(t, `SELECT count(*) FROM shop.record_revision r JOIN shop.account_google_identity g ON g.id = r.target_row
	 WHERE r.target_table_code = 'account_google_identity' AND g.google_sub_code = $1 AND r.person_id = $2
	 AND r.reason = 'taikhoan/go_google'`, sub, phien.so("person_id")); n != 1 {
		t.Fatal("lần gỡ phải có vết mang tên chính chủ")
	}
	moi := k.dangNhap(t, nv, "mat-khau-nv-1", false)
	muon(t, "gắn lại", k.ganGoogle(t, moi.cookie, token, "mat-khau-nv-1"), http.StatusOK, "")
	muon(t, "chủ quán gỡ hộ", k.goGoogleHo(t, chu, acc), http.StatusOK, "")
	muon(t, "phiên của người bị gỡ", k.goi(t, "GET", "/sessions/current", moi.cookie, nil), http.StatusUnauthorized, "unauthenticated")

	// Đang khoá: chủ quán vẫn gỡ được.
	lai := k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie
	muon(t, "gắn lần ba", k.ganGoogle(t, lai, token, "mat-khau-nv-1"), http.StatusOK, "")
	muon(t, "khoá", k.quyet(t, chu, acc, "lock"), http.StatusOK, "")
	muon(t, "chủ quán gỡ khi đang khoá", k.goGoogleHo(t, chu, acc), http.StatusOK, "")

	cho, choSub, _ := theGoogle(t, "cho")
	muon(t, "yêu cầu chờ", k.bamGoogle(t, cho, false), http.StatusAccepted, "")
	muon(t, "chủ quán gỡ của yêu cầu chờ duyệt", k.goGoogleHo(t, chu, k.giu(t, choSub)), http.StatusConflict, "account_not_active")
	chuAcc := k.dem(t, `SELECT a.id FROM shop.account a JOIN shop.login_session s ON s.account_id = a.id
	 WHERE s.token_hash = sha256(convert_to($1, 'UTF8'))`, chu)
	muon(t, "chủ quán gỡ của chính mình phải đi cửa có mật khẩu", k.goGoogleHo(t, chu, chuAcc), http.StatusBadRequest, "invalid_request")
	muon(t, "tài khoản không có", k.goGoogleHo(t, chu, 1<<40), http.StatusConflict, "account_not_active")
}

// C14, C15: hai lời gọi tranh nhau một tài khoản ra đúng trạng thái theo thứ tự khoá, không deadlock.
func TestI033_GoogleTranhVoiKhoaVaDuyet(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")

	token, _, acc := k.googleDaDuyet(t, chu, "chen")
	ra := k.xepHang(t, khoaTaiKhoan, []any{acc},
		func() traVe { return k.quyet(t, chu, acc, "lock") },
		func() traVe { return k.bamGoogle(t, token, false) })
	muon(t, "khoá trước", ra[0], http.StatusOK, "")
	muon(t, "Google sau lần khoá", ra[1], http.StatusConflict, "account_not_active")

	yeuCau := func(ten string) (phien, token, sub string, that, thua int64) {
		nv, that := k.nhanVien(t, chu, ten)
		token, sub, _ = theGoogle(t, ten)
		muon(t, "lỡ bấm", k.bamGoogle(t, token, false), http.StatusAccepted, "")
		return k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie, token, sub, that, k.giu(t, sub)
	}
	phien, token, sub, _, thua := yeuCau("duyettruoc")
	ra = k.xepHang(t, khoaTaiKhoan, []any{thua},
		func() traVe { return k.quyet(t, chu, thua, "approval") },
		func() traVe { return k.ganGoogle(t, phien, token, "mat-khau-nv-1") })
	muon(t, "duyệt trước", ra[0], http.StatusOK, "")
	muon(t, "gắn sau lần duyệt", ra[1], http.StatusConflict, "google_identity_taken")
	if k.giu(t, sub) != thua {
		t.Fatal("Google ở lại tài khoản vừa duyệt")
	}
	phien, token, sub, that, thua := yeuCau("gantruoc")
	ra = k.xepHang(t, khoaTaiKhoan, []any{thua},
		func() traVe { return k.ganGoogle(t, phien, token, "mat-khau-nv-1") },
		func() traVe { return k.quyet(t, chu, thua, "approval") },
		func() traVe { return k.bamGoogle(t, token, false) })
	muon(t, "gắn trước", ra[0], http.StatusOK, "")
	muon(t, "duyệt sau lần gắn", ra[1], http.StatusConflict, "account_no_login_way")
	muon(t, "bấm Google giữa lúc đổi chủ", ra[2], http.StatusCreated, "")
	if k.giu(t, sub) != that {
		t.Fatal("Google ở tài khoản thật")
	}

	ra = k.xepHang(t, khoaTaiKhoan, []any{that},
		func() traVe { return k.goGoogleHo(t, chu, that) },
		func() traVe { return k.bamGoogle(t, token, false) },
		func() traVe { return k.goGoogle(t, phien, "mat-khau-nv-1") })
	muon(t, "chủ quán gỡ trước", ra[0], http.StatusOK, "")
	// Yêu cầu thừa vẫn mang Gmail ấy, nên Google không còn gắn đâu cũng không thành yêu cầu mới.
	muon(t, "bấm Google lúc vừa bị gỡ", ra[1], http.StatusConflict, "email_taken")
	muon(t, "chính chủ gỡ sau", ra[2], http.StatusUnauthorized, "unauthenticated")
}

// chenNgang giữ khoá tài khoản acc cho lời gọi cho đứng chờ, rồi gọi chen. chen xong sớm hay cũng phải chờ thì đều thả
// khoá, nên thứ tự khoá ngược nhau hiện ra thành deadlock (500).
func (k khung) chenNgang(t *testing.T, acc int64, cho, chen func() traVe) (sauCho, sauChen traVe) {
	t.Helper()
	giu, err := pgx.Connect(k.ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { giu.Close(context.Background()) })
	if _, err = giu.Exec(k.ctx, "BEGIN"); err != nil {
		t.Fatal(err)
	}
	if _, err = giu.Exec(k.ctx, khoaTaiKhoan, acc); err != nil {
		t.Fatal(err)
	}
	c1, c2 := make(chan traVe, 1), make(chan traVe, 1)
	go func() { c1 <- cho() }()
	for han := time.Now().Add(4 * time.Second); k.dem(t, `SELECT count(*) FROM pg_stat_activity
	 WHERE datname = current_database() AND wait_event_type = 'Lock'`) == 0; time.Sleep(10 * time.Millisecond) {
		if time.Now().After(han) {
			t.Fatal("lời gọi đầu không chờ khoá")
		}
	}
	go func() { c2 <- chen() }()
	daXong := false
	select {
	case sauChen = <-c2:
		daXong = true
	case <-time.After(2 * time.Second):
	}
	if _, err = giu.Exec(k.ctx, "COMMIT"); err != nil {
		t.Fatal(err)
	}
	sauCho = <-c1
	if !daXong {
		sauChen = <-c2
	}
	return sauCho, sauChen
}

// C15: tự gắn Google đang ở tài khoản đã duyệt không được khoá tài khoản ấy, vì cửa chủ quán khoá theo chiều ngược.
func TestI033_GanGoogleCuaChuQuanKhongDeadlock(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, acc := k.nhanVien(t, chu, "nv")
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie
	token, sub, _ := theGoogle(t, "chu")
	muon(t, "chủ quán gắn", k.ganGoogle(t, chu, token, "mat-khau-chu-quan"), http.StatusOK, "")
	chuAcc := k.giu(t, sub)
	go1, gan := k.chenNgang(t, chuAcc,
		func() traVe { return k.goGoogleHo(t, chu, acc) },
		func() traVe { return k.ganGoogle(t, phien, token, "mat-khau-nv-1") })
	muon(t, "chủ quán gỡ hộ", go1, http.StatusConflict, "google_not_linked")
	muon(t, "gắn Google của chủ quán", gan, http.StatusConflict, "google_identity_taken")
	if k.giu(t, sub) != chuAcc {
		t.Fatal("Google phải ở lại chủ quán")
	}
}

// C15: phiên mở sau lúc giao dịch gỡ hay khoá bắt đầu vẫn bị kết thúc, không vướng CHECK mốc kết thúc của phiên.
func TestI033_PhienMoTrongLucChoGoVanBiKetThuc(t *testing.T) {
	k := dung(t)
	_, chu := k.chuQuan(t, "chu")
	nv, acc := k.nhanVien(t, chu, "nv")
	phien := k.dangNhap(t, nv, "mat-khau-nv-1", false).cookie
	token, sub, _ := theGoogle(t, "nv")
	muon(t, "gắn", k.ganGoogle(t, phien, token, "mat-khau-nv-1"), http.StatusOK, "")
	chuAcc := k.dem(t, `SELECT account_id FROM shop.login_session WHERE token_hash = sha256(convert_to($1, 'UTF8'))`, chu)
	conMo := func(viec string) {
		if n := k.dem(t, "SELECT count(*) FROM shop.login_session WHERE account_id = $1 AND ended_at IS NULL", acc); n != 0 {
			t.Fatalf("%s: còn %d phiên mở", viec, n)
		}
	}
	bo, vao := k.chenNgang(t, chuAcc,
		func() traVe { return k.goGoogleHo(t, chu, acc) },
		func() traVe { return k.bamGoogle(t, token, false) })
	muon(t, "vào chen giữa", vao, http.StatusCreated, "")
	muon(t, "gỡ hộ", bo, http.StatusOK, "")
	conMo("gỡ hộ")
	if k.giu(t, sub) != 0 {
		t.Fatal("Google còn gắn")
	}
	bo, vao = k.chenNgang(t, chuAcc,
		func() traVe { return k.quyet(t, chu, acc, "lock") },
		func() traVe { return k.dangNhap(t, nv, "mat-khau-nv-1", false) })
	muon(t, "vào chen giữa", vao, http.StatusCreated, "")
	muon(t, "khoá", bo, http.StatusOK, "")
	conMo("khoá")
}

// Chưa cấu hình Client ID ⇒ cửa Google đóng, cửa mật khẩu không đổi.
func TestI033_GoogleChuaCauHinhThiDong(t *testing.T) {
	r := gin.New()
	taikhoan.Routes(r, taikhoan.NewService(nil, nil).WithGoogle("  ", googleGia{}))
	w := httptest.NewRecorder()
	req := httptest.NewRequest("POST", "/sessions/google", strings.NewReader(`{"credential":"a|b@c|d"}`))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusServiceUnavailable || !strings.Contains(w.Body.String(), "google_login_disabled") {
		t.Fatalf("muốn 503 google_login_disabled, có %d %s", w.Code, w.Body)
	}
}
