// TKK-02 (ADR-156 điểm 10 và *Sửa đổi 2026-12-10 (U-134)*; I-035, I-048): test hồi quy của chín cửa khách và hai cửa
// chủ quán. Claude viết TRƯỚC khi có cửa (2026-12-11), đỏ cho tới khi cửa được dựng; người thi công làm cho xanh mà
// không sửa điều kiện kiểm nào. Gọi thật qua Gin như trình duyệt (cookie `banhcuon_khach` cho khách, `banhcuon_phien`
// cho người của quán), trên PostgreSQL thật (QC-16). Bộ kiểm Google là bản giả `googleVerifierFake` của t267_google_test.go.
//
// Hợp đồng Claude chốt cho lát này (openapi.yaml ghi lại đúng hình này):
//
//	PUT  /customer-accounts/current/display-name   {display_name}                                  → 200 CustomerProfile
//	PUT  /customer-accounts/current/phone          {phone, current_password | google_credential}   → 200 CustomerProfile
//	PUT  /customer-accounts/current/email          {email, current_password | google_credential}   → 202 CustomerProfile
//	POST /customer-accounts/current/deletion       {current_password | google_credential}          → 200 {status:"ok"}, xoá cookie
//	GET  /customer-accounts/current/delivery-addresses                                             → 200 {addresses:[DeliveryAddress]}
//	POST /customer-accounts/current/delivery-addresses              (DeliveryAddressInput)         → 201 DeliveryAddress
//	PUT  /customer-accounts/current/delivery-addresses/{id}         (DeliveryAddressInput)         → 200 DeliveryAddress
//	POST /customer-accounts/current/delivery-addresses/{id}/removal                                → 200 {addresses:[…]}
//	POST /customer-accounts/current/delivery-addresses/{id}/default                                → 200 {addresses:[…]}
//	GET  /customer-account-deletions                                                               → 200 {deletions:[DeletedCustomer]}
//	POST /customer-account-deletions/acknowledgements {customer_account_ids}                      → 200 {status:"ok"}
//
// DeliveryAddressInput = label, recipient_name (tuỳ chọn), recipient_phone, address. DeliveryAddress = input đã chuẩn
// hoá + delivery_address_id, is_default, created_at; danh sách xếp theo created_at, id tăng. DeletedCustomer =
// customer_account_id, display_name, deleted_phone, deleted_email, deleted_at; mới xoá nhất trước.
//
// Xác thực lại (ADR-156 điểm 7): gửi đúng một trong current_password · google_credential, thiếu hay thừa ⇒ 400
// invalid_request. Tài khoản có mật khẩu gửi google_credential ⇒ 400 invalid_request (trường current_password); tài
// khoản không mật khẩu gửi current_password ⇒ 400 invalid_request (trường google_credential).
package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/khach"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

// tkMailer ghi lại mọi thư thay cho SMTP.
type tkMailer struct {
	verifyTo, verifyLinks []string
	resetTo, resetTokens  []string
}

func (m *tkMailer) SendEmailVerification(_ context.Context, email, link string) error {
	m.verifyTo = append(m.verifyTo, email)
	m.verifyLinks = append(m.verifyLinks, link)
	return nil
}
func (m *tkMailer) SendPasswordReset(_ context.Context, email, token string) error {
	m.resetTo = append(m.resetTo, email)
	m.resetTokens = append(m.resetTokens, token)
	return nil
}

var _ taikhoan.Mailer = (*tkMailer)(nil)

type tkFixture struct {
	t        *testing.T
	ctx      context.Context
	pool     interface{ Close() }
	owner    *pgx.Conn
	r        *gin.Engine
	mail     *tkMailer
	google   *googleVerifierFake
	chu      *http.Cookie
	quay     *http.Cookie
	sequence int
}

func tkSetup(t *testing.T) *tkFixture {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	t.Cleanup(cancel)
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { owner.Close(context.Background()) })
	f := &tkFixture{t: t, ctx: ctx, pool: pool, owner: owner, mail: &tkMailer{}, google: &googleVerifierFake{}}
	f.r = gin.New()
	f.r.HandleMethodNotAllowed = true
	f.r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	khach.Routes(f.r, khach.NewService(pool, f.mail).WithOrigin("https://quan.test").WithGoogle("client", f.google))
	var chu, quay int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person (display_name, is_owner) VALUES ($1, true) RETURNING id`, "TKK-02 chủ · "+t.Name()).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person (display_name, is_owner) VALUES ($1, false) RETURNING id`, "TKK-02 quầy · "+t.Name()).Scan(&quay); err != nil {
		t.Fatal(err)
	}
	f.chu = &http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, chu)}
	f.quay = &http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, quay)}
	return f
}

// call gửi một yêu cầu JSON, trả mã trạng thái, thân (đối tượng) và cookie khách nếu phản hồi đặt nó.
func (f *tkFixture) call(method, path string, body any, cookies ...*http.Cookie) (int, map[string]any, *http.Cookie) {
	f.t.Helper()
	var rd *bytes.Reader
	if body != nil {
		raw, err := json.Marshal(body)
		if err != nil {
			f.t.Fatal(err)
		}
		rd = bytes.NewReader(raw)
	} else {
		rd = bytes.NewReader(nil)
	}
	req := httptest.NewRequest(method, path, rd).WithContext(f.ctx)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	for _, c := range cookies {
		req.AddCookie(c)
	}
	w := httptest.NewRecorder()
	f.r.ServeHTTP(w, req)
	out := map[string]any{}
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	var set *http.Cookie
	for _, c := range w.Result().Cookies() {
		if c.Name == authz.CookieKhach {
			set = c
		}
	}
	f.t.Logf("%s %s ⇒ %d %s", method, path, w.Code, strings.TrimSpace(w.Body.String()))
	return w.Code, out, set
}

// want kiểm mã trạng thái và mã lỗi (code rỗng = không kiểm mã lỗi).
func (f *tkFixture) want(what string, st int, body map[string]any, status int, code string) {
	f.t.Helper()
	if st != status || (code != "" && body["code"] != code) {
		f.t.Fatalf("%s: muốn %d %s, được %d %v", what, status, code, st, body)
	}
}

func (f *tkFixture) wantField(what string, st int, body map[string]any, status int, code, field string) {
	f.t.Helper()
	f.want(what, st, body, status, code)
	if body["field"] != field {
		f.t.Fatalf("%s: muốn trường %q, được %v", what, field, body)
	}
}

func (f *tkFixture) unique() string {
	f.sequence++
	return fmt.Sprintf("%d%d", time.Now().UnixNano()%1_000_000_000, f.sequence)
}

func (f *tkFixture) phone() string {
	f.sequence++
	return fmt.Sprintf("09%08d", (time.Now().UnixNano()/1000+int64(f.sequence)*7919)%100_000_000)
}

type tkKhach struct {
	id     int64
	cookie *http.Cookie
}

// register mở tài khoản khách (số và/hoặc Gmail, có mật khẩu); Gmail được xác nhận ngay qua thư.
func (f *tkFixture) register(phone, email, password string) tkKhach {
	f.t.Helper()
	in := map[string]any{"display_name": "Khách " + f.t.Name(), "password": password}
	if phone != "" {
		in["phone"] = phone
	}
	if email != "" {
		in["email"] = email
	}
	st, b, c := f.call("POST", "/customer-accounts", in)
	if st != 201 || c == nil {
		f.t.Fatalf("đăng ký: %d %v", st, b)
	}
	if email != "" {
		f.confirmLast()
	}
	return tkKhach{int64(b["customer_account_id"].(float64)), c}
}

func (f *tkFixture) lastVerification() string {
	f.t.Helper()
	u, err := url.Parse(f.mail.verifyLinks[len(f.mail.verifyLinks)-1])
	if err != nil {
		f.t.Fatal(err)
	}
	return u.Query().Get("ma")
}

func (f *tkFixture) confirmLast() map[string]any {
	f.t.Helper()
	st, b, _ := f.call("POST", "/customer-email-verifications", map[string]any{"token": f.lastVerification()})
	if st != 200 {
		f.t.Fatalf("xác nhận Gmail: %d %v", st, b)
	}
	return b
}

func (f *tkFixture) login(identifier, password string) (int, map[string]any, *http.Cookie) {
	f.t.Helper()
	return f.call("POST", "/customer-sessions", map[string]any{"identifier": identifier, "password": password})
}

func (f *tkFixture) googleLogin(sub, email string) tkKhach {
	f.t.Helper()
	f.google.err = nil
	f.google.claims = google.Claims{Sub: sub, Email: email, Name: "Google " + f.t.Name()}
	st, b, c := f.call("POST", "/customer-sessions/google", map[string]any{"credential": "tok"})
	if st != 201 || c == nil {
		f.t.Fatalf("Google: %d %v", st, b)
	}
	return tkKhach{int64(b["customer_account_id"].(float64)), c}
}

func (f *tkFixture) scalar(dest any, sql string, args ...any) {
	f.t.Helper()
	if err := f.owner.QueryRow(f.ctx, sql, args...).Scan(dest); err != nil {
		f.t.Fatalf("%s: %v", sql, err)
	}
}

func str(v any) string {
	if s, ok := v.(string); ok {
		return s
	}
	return ""
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 1 · ADR-156 điểm 4 — đổi tên.

func TestI035_TKK02_DoiTenKhongCanMatKhau(t *testing.T) {
	f := tkSetup(t)
	a := f.register(f.phone(), "", "mat-khau-tkk02")
	st, b, _ := f.call("PUT", "/customer-accounts/current/display-name", map[string]any{"display_name": "  Lan Mới  "}, a.cookie)
	if st != 200 || b["display_name"] != "Lan Mới" || int64(b["customer_account_id"].(float64)) != a.id {
		t.Fatalf("đổi tên: %d %v", st, b)
	}
	st, b, _ = f.call("PUT", "/customer-accounts/current/display-name", map[string]any{"display_name": "   "}, a.cookie)
	f.wantField("tên rỗng", st, b, 400, "invalid_request", "display_name")
	st, b, _ = f.call("PUT", "/customer-accounts/current/display-name", map[string]any{"display_name": strings.Repeat("ê", 101)}, a.cookie)
	f.wantField("tên quá 100", st, b, 400, "invalid_request", "display_name")
	st, b, _ = f.call("PUT", "/customer-accounts/current/display-name", map[string]any{"display_name": "Không phiên"})
	f.want("không cookie", st, b, 401, "unauthenticated")
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 2 · ADR-156 điểm 5, 7 — đổi số điện thoại, xác thực lại bằng đúng một cách.

func TestI035_TKK02_DoiSoCanDungMotXacThuc(t *testing.T) {
	f := tkSetup(t)
	cu, khac := f.phone(), f.phone()
	a := f.register(cu, "", "mat-khau-tkk02")
	f.register(khac, "", "mat-khau-tkk02")
	moi := f.phone()
	path := "/customer-accounts/current/phone"

	st, b, _ := f.call("PUT", path, map[string]any{"phone": moi}, a.cookie)
	f.want("thiếu xác thực", st, b, 400, "invalid_request")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": moi, "current_password": "mat-khau-tkk02", "google_credential": "tok"}, a.cookie)
	f.want("thừa xác thực", st, b, 400, "invalid_request")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": moi, "google_credential": "tok"}, a.cookie)
	f.wantField("tài khoản có mật khẩu gửi token", st, b, 400, "invalid_request", "current_password")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": moi, "current_password": "sai-mat-khau"}, a.cookie)
	f.want("sai mật khẩu", st, b, 401, "login_failed")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": "+84 " + khac[1:], "current_password": "mat-khau-tkk02"}, a.cookie)
	f.want("số của khách khác", st, b, 409, "phone_taken")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": "abc", "current_password": "mat-khau-tkk02"}, a.cookie)
	f.want("số sai dạng", st, b, 400, "identifier_invalid")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": "lan.tkk02@gmail.com", "current_password": "mat-khau-tkk02"}, a.cookie)
	f.want("Gmail ở ô số", st, b, 400, "identifier_invalid")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": "", "current_password": "mat-khau-tkk02"}, a.cookie)
	f.wantField("bỏ trống số đã có", st, b, 400, "invalid_request", "phone")

	// Có hiệu lực ngay, không OTP; số cũ rảnh cho người khác.
	st, b, _ = f.call("PUT", path, map[string]any{"phone": "+84 " + moi[1:], "current_password": "mat-khau-tkk02"}, a.cookie)
	if st != 200 || str(b["phone"]) != moi {
		t.Fatalf("đổi số: %d %v", st, b)
	}
	if st, b, _ = f.login(moi, "mat-khau-tkk02"); st != 201 {
		t.Fatalf("đăng nhập số mới: %d %v", st, b)
	}
	st, b, _ = f.login(cu, "mat-khau-tkk02")
	f.want("đăng nhập số cũ", st, b, 401, "login_failed")
	f.register(cu, "", "mat-khau-khac")

	// Tài khoản chỉ có Gmail thêm số qua cùng cửa.
	g := f.register("", "chi.gmail."+f.unique()+"@gmail.com", "mat-khau-tkk02")
	them := f.phone()
	if st, b, _ = f.call("PUT", path, map[string]any{"phone": them, "current_password": "mat-khau-tkk02"}, g.cookie); st != 200 || str(b["phone"]) != them {
		t.Fatalf("thêm số cho tài khoản Gmail: %d %v", st, b)
	}
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 2, 3 · ADR-156 điểm 2, 7 — tài khoản tạo bằng nút Google xác thực lại bằng ID token mới.

func TestI035_TKK02_TaiKhoanGoogleXacThucBangToken(t *testing.T) {
	f := tkSetup(t)
	sub := "tkk02-" + f.unique()
	email := "google." + f.unique() + "@gmail.com"
	g := f.googleLogin(sub, email)
	path := "/customer-accounts/current/phone"
	moi := f.phone()

	st, b, _ := f.call("PUT", path, map[string]any{"phone": moi, "current_password": "bat-ky"}, g.cookie)
	f.wantField("tài khoản không mật khẩu gửi mật khẩu", st, b, 400, "invalid_request", "google_credential")
	f.google.claims = google.Claims{Sub: "khac-" + sub, Email: email}
	st, b, _ = f.call("PUT", path, map[string]any{"phone": moi, "google_credential": "tok"}, g.cookie)
	f.want("token của sub khác", st, b, 401, "google_token_invalid")
	f.google.err = fmt.Errorf("chữ ký sai")
	st, b, _ = f.call("PUT", path, map[string]any{"phone": moi, "google_credential": "tok"}, g.cookie)
	f.want("token sai", st, b, 401, "google_token_invalid")
	f.google.err = nil
	f.google.claims = google.Claims{Sub: sub, Email: email}
	if st, b, _ = f.call("PUT", path, map[string]any{"phone": moi, "google_credential": "tok"}, g.cookie); st != 200 || str(b["phone"]) != moi {
		t.Fatalf("đổi số bằng token: %d %v", st, b)
	}
	moiGmail := "google.moi." + f.unique() + "@gmail.com"
	if st, b, _ = f.call("PUT", "/customer-accounts/current/email", map[string]any{"email": moiGmail, "google_credential": "tok"}, g.cookie); st != 202 || str(b["pending_email"]) != moiGmail {
		t.Fatalf("đổi Gmail bằng token: %d %v", st, b)
	}
	f.google.claims = google.Claims{Sub: "khac-" + sub, Email: email}
	st, b, _ = f.call("POST", "/customer-accounts/current/deletion", map[string]any{"google_credential": "tok"}, g.cookie)
	f.want("xoá bằng token sub khác", st, b, 401, "google_token_invalid")
	f.google.claims = google.Claims{Sub: sub, Email: email}
	if st, b, _ = f.call("POST", "/customer-accounts/current/deletion", map[string]any{"google_credential": "tok"}, g.cookie); st != 200 {
		t.Fatalf("xoá bằng token: %d %v", st, b)
	}
	var released bool
	f.scalar(&released, `SELECT released_at IS NOT NULL FROM shop.customer_google_identity WHERE customer_account_id = $1`, g.id)
	if !released {
		t.Fatal("xoá không nhả sub Google")
	}
	// Cùng tài khoản Google vào lại ⇒ tài khoản mới, trống.
	n := f.googleLogin(sub, email)
	if n.id == g.id {
		t.Fatal("nút Google mở lại tài khoản đã xoá")
	}
	st, b, _ = f.call("GET", "/customer-sessions/current", nil, n.cookie)
	if st != 200 || b["phone"] != nil || b["delivery_address"] != nil {
		t.Fatalf("tài khoản Google mới không trống: %d %v", st, b)
	}
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 3 · ADR-156 điểm 1, 3 — xoá tài khoản.

func TestI035_TKK02_XoaTaiKhoanDoiSoGmailKhepPhien(t *testing.T) {
	f := tkSetup(t)
	phone, email := f.phone(), "xoa."+f.unique()+"@gmail.com"
	a := f.register(phone, email, "mat-khau-tkk02")
	_, _, second := f.login(phone, "mat-khau-tkk02")
	if second == nil {
		t.Fatal("phiên thứ hai")
	}
	if st, b, _ := f.call("POST", "/customer-accounts/current/delivery-addresses", map[string]any{"label": "Nhà", "recipient_phone": phone, "address": "1 Phố Huế"}, a.cookie); st != 201 {
		t.Fatalf("thêm địa chỉ: %d %v", st, b)
	}
	if st, b, _ := f.call("POST", "/customer-password-reset-requests", map[string]any{"email": email}); st != 202 || len(f.mail.resetTokens) != 1 {
		t.Fatalf("mã đặt lại: %d %v", st, b)
	}
	reset := f.mail.resetTokens[0]
	path := "/customer-accounts/current/deletion"

	st, b, _ := f.call("POST", path, map[string]any{}, a.cookie)
	f.want("xoá thiếu xác thực", st, b, 400, "invalid_request")
	st, b, _ = f.call("POST", path, map[string]any{"current_password": "sai"}, a.cookie)
	f.want("xoá sai mật khẩu", st, b, 401, "login_failed")
	st, b, _ = f.call("POST", path, map[string]any{"current_password": "mat-khau-tkk02"})
	f.want("xoá không phiên", st, b, 401, "unauthenticated")

	st, b, cleared := f.call("POST", path, map[string]any{"current_password": "mat-khau-tkk02"}, a.cookie)
	if st != 200 || cleared == nil || cleared.MaxAge >= 0 || cleared.Value != "" {
		t.Fatalf("xoá: %d %v cookie=%+v", st, b, cleared)
	}
	var shape bool
	f.scalar(&shape, `SELECT deleted_at IS NOT NULL AND phone IS NULL AND email IS NULL AND pending_email IS NULL
		AND deleted_phone = $2 AND deleted_email = $3 FROM shop.customer_account WHERE id = $1`, a.id, phone, email)
	if !shape {
		t.Fatal("dòng đã xoá sai hình")
	}
	var open, closed int
	f.scalar(&open, `SELECT count(*) FROM shop.customer_session WHERE customer_account_id = $1 AND ended_at IS NULL`, a.id)
	f.scalar(&closed, `SELECT count(*) FROM shop.customer_session WHERE customer_account_id = $1 AND end_reason = 'xoa_tai_khoan'`, a.id)
	if open != 0 || closed != 2 {
		t.Fatalf("phiên: còn mở %d, khép xoa_tai_khoan %d", open, closed)
	}
	var addresses int
	f.scalar(&addresses, `SELECT count(*) FROM shop.customer_delivery_address WHERE customer_account_id = $1`, a.id)
	if addresses != 1 {
		t.Fatal("xoá chạm sổ địa chỉ")
	}
	for _, c := range []*http.Cookie{a.cookie, second} {
		st, b, _ = f.call("GET", "/customer-sessions/current", nil, c)
		f.want("phiên sau khi xoá", st, b, 401, "unauthenticated")
	}
	for _, id := range []string{phone, email} {
		st, b, _ = f.login(id, "mat-khau-tkk02")
		f.want("đăng nhập "+id+" sau khi xoá", st, b, 401, "login_failed")
	}
	st, b, _ = f.call("POST", "/customer-password-resets", map[string]any{"token": reset, "new_password": "mat-khau-moi-1"})
	f.want("mã đặt lại cũ", st, b, 400, "reset_token_invalid")

	// Lớp thứ hai: phiên còn mở của tài khoản đã xoá (dựng thẳng ở database) vẫn bị authz.CustomerSession từ chối.
	token := strings.Repeat("x", 43)
	h := sha256.Sum256([]byte(token))
	if _, err := f.owner.Exec(f.ctx, `INSERT INTO shop.customer_session (customer_account_id, token_hash, expires_at) VALUES ($1, $2, now() + interval '1 hour')`, a.id, h[:]); err != nil {
		t.Fatal(err)
	}
	st, b, _ = f.call("GET", "/customer-sessions/current", nil, &http.Cookie{Name: authz.CookieKhach, Value: token})
	f.want("phiên mở của tài khoản đã xoá", st, b, 401, "unauthenticated")

	// Cùng số, cùng Gmail đăng ký lại ⇒ tài khoản mới, trống.
	n := f.register(phone, email, "mat-khau-moi-2")
	if n.id == a.id {
		t.Fatal("đăng ký lại mở tài khoản đã xoá")
	}
	st, b, _ = f.call("GET", "/customer-accounts/current/delivery-addresses", nil, n.cookie)
	if list, _ := b["addresses"].([]any); st != 200 || len(list) != 0 {
		t.Fatalf("tài khoản mới không trống: %d %v", st, b)
	}
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 4 · ADR-156 điểm 6 — đổi Gmail qua pending_email.

func TestI035_TKK02_DoiGmailQuaGmailCho(t *testing.T) {
	f := tkSetup(t)
	u := f.unique()
	cu := "cu." + u + "@gmail.com"
	a := f.register("", cu, "mat-khau-tkk02") // mã #1 trong giờ
	taken := "trung." + u + "@gmail.com"
	f.register("", taken, "mat-khau-tkk02")
	path := "/customer-accounts/current/email"

	st, b, _ := f.call("PUT", path, map[string]any{"email": "moi." + u + "@gmail.com"}, a.cookie)
	f.want("thiếu xác thực", st, b, 400, "invalid_request")
	st, b, _ = f.call("PUT", path, map[string]any{"email": "moi." + u + "@gmail.com", "current_password": "sai"}, a.cookie)
	f.want("sai mật khẩu", st, b, 401, "login_failed")
	st, b, _ = f.call("PUT", path, map[string]any{"email": strings.ToUpper(taken), "current_password": "mat-khau-tkk02"}, a.cookie)
	f.want("Gmail của khách khác", st, b, 409, "email_taken")
	st, b, _ = f.call("PUT", path, map[string]any{"email": "khong-phai-thu", "current_password": "mat-khau-tkk02"}, a.cookie)
	f.want("Gmail sai dạng", st, b, 400, "identifier_invalid")

	mot := "moi1." + u + "@gmail.com"
	before := len(f.mail.verifyLinks)
	st, b, _ = f.call("PUT", path, map[string]any{"email": strings.ToUpper(mot), "current_password": "mat-khau-tkk02"}, a.cookie) // mã #2
	if st != 202 || str(b["email"]) != cu || str(b["pending_email"]) != mot || len(f.mail.verifyLinks) != before+1 || f.mail.verifyTo[before] != mot {
		t.Fatalf("đổi Gmail: %d %v thư=%v", st, b, f.mail.verifyTo)
	}
	maMot := f.lastVerification()
	var hours float64
	f.scalar(&hours, `SELECT extract(epoch FROM expires_at - created_at) / 3600 FROM shop.customer_email_verification WHERE customer_account_id = $1 AND email = $2`, a.id, mot)
	if hours != 24 {
		t.Fatalf("hạn mã: %v giờ", hours)
	}
	// Gmail cũ vẫn đăng nhập và nhận thư đặt lại; Gmail chờ chưa đăng nhập được.
	if st, b, _ = f.login(cu, "mat-khau-tkk02"); st != 201 {
		t.Fatalf("Gmail cũ trong lúc chờ: %d %v", st, b)
	}
	st, b, _ = f.login(mot, "mat-khau-tkk02")
	f.want("Gmail chờ đăng nhập", st, b, 401, "login_failed")
	f.call("POST", "/customer-password-reset-requests", map[string]any{"email": cu})
	if len(f.mail.resetTo) != 1 || f.mail.resetTo[0] != cu {
		t.Fatalf("thư đặt lại trong lúc chờ: %v", f.mail.resetTo)
	}

	hai := "moi2." + u + "@gmail.com"
	if st, b, _ = f.call("PUT", path, map[string]any{"email": hai, "current_password": "mat-khau-tkk02"}, a.cookie); st != 202 || str(b["pending_email"]) != hai { // mã #3
		t.Fatalf("đổi lần hai: %d %v", st, b)
	}
	maHai := f.lastVerification()
	st, b, _ = f.call("PUT", path, map[string]any{"email": "moi3." + u + "@gmail.com", "current_password": "mat-khau-tkk02"}, a.cookie)
	f.want("mã thứ tư trong giờ", st, b, 429, "verification_rate_limited")

	st, b, _ = f.call("POST", "/customer-email-verifications", map[string]any{"token": maMot})
	f.want("mã của Gmail chờ đã bị thay", st, b, 400, "verification_invalid")
	st, b, _ = f.call("POST", "/customer-email-verifications", map[string]any{"token": maHai})
	if st != 200 || str(b["email"]) != hai || b["pending_email"] != nil {
		t.Fatalf("xác nhận Gmail mới: %d %v", st, b)
	}
	if st, b, _ = f.login(hai, "mat-khau-tkk02"); st != 201 {
		t.Fatalf("đăng nhập Gmail mới: %d %v", st, b)
	}
	st, b, _ = f.login(cu, "mat-khau-tkk02")
	f.want("Gmail cũ sau xác nhận", st, b, 401, "login_failed")

	// Gõ đúng Gmail đang dùng ⇒ huỷ lần đổi đang chờ.
	c := f.register("", "huy."+u+"@gmail.com", "mat-khau-tkk02")
	if st, b, _ = f.call("PUT", path, map[string]any{"email": "huy.cho." + u + "@gmail.com", "current_password": "mat-khau-tkk02"}, c.cookie); st != 202 {
		t.Fatalf("đổi để huỷ: %d %v", st, b)
	}
	maHuy := f.lastVerification()
	if st, b, _ = f.call("PUT", path, map[string]any{"email": "huy." + u + "@gmail.com", "current_password": "mat-khau-tkk02"}, c.cookie); st != 202 || b["pending_email"] != nil || str(b["email"]) != "huy."+u+"@gmail.com" {
		t.Fatalf("huỷ lần đổi: %d %v", st, b)
	}
	st, b, _ = f.call("POST", "/customer-email-verifications", map[string]any{"token": maHuy})
	f.want("mã của lần đổi đã huỷ", st, b, 400, "verification_invalid")
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 5 · ADR-156 điểm 8 · I-048 — sổ địa chỉ.

func diaChi(label, phone, address string) map[string]any {
	return map[string]any{"label": label, "recipient_name": "Người nhận " + label, "recipient_phone": phone, "address": address}
}

func idsOf(t *testing.T, b map[string]any) (ids []int64, defaults []int64) {
	t.Helper()
	list, ok := b["addresses"].([]any)
	if !ok {
		t.Fatalf("không có addresses: %v", b)
	}
	for _, raw := range list {
		a := raw.(map[string]any)
		id := int64(a["delivery_address_id"].(float64))
		ids = append(ids, id)
		if a["is_default"] == true {
			defaults = append(defaults, id)
		}
	}
	return ids, defaults
}

func TestI048_TKK02_SoDiaChiMotMacDinhTranNam(t *testing.T) {
	f := tkSetup(t)
	a := f.register(f.phone(), "", "mat-khau-tkk02")
	b2 := f.register(f.phone(), "", "mat-khau-tkk02")
	base := "/customer-accounts/current/delivery-addresses"

	st, b, _ := f.call("GET", base, nil, a.cookie)
	if ids, _ := idsOf(t, b); st != 200 || len(ids) != 0 {
		t.Fatalf("sổ trống: %d %v", st, b)
	}
	st, b, _ = f.call("POST", base, map[string]any{"label": "", "recipient_phone": "0912000001", "address": "x"}, a.cookie)
	f.wantField("nhãn rỗng", st, b, 400, "invalid_request", "label")
	st, b, _ = f.call("POST", base, map[string]any{"label": strings.Repeat("n", 41), "recipient_phone": "0912000001", "address": "x"}, a.cookie)
	f.wantField("nhãn quá 40", st, b, 400, "invalid_request", "label")
	st, b, _ = f.call("POST", base, map[string]any{"label": "Nhà", "recipient_phone": "abc", "address": "x"}, a.cookie)
	f.wantField("số người nhận sai", st, b, 400, "identifier_invalid", "recipient_phone")
	st, b, _ = f.call("POST", base, map[string]any{"label": "Nhà", "recipient_phone": "0912000001", "address": "  "}, a.cookie)
	f.wantField("địa chỉ rỗng", st, b, 400, "invalid_request", "address")

	// Địa chỉ đầu tự mặc định; số người nhận chuẩn hoá; tên người nhận tuỳ chọn.
	st, b, _ = f.call("POST", base, map[string]any{"label": " Nhà ", "recipient_phone": "+84 912 000 001", "address": "1 Phố Huế"}, a.cookie)
	if st != 201 || b["is_default"] != true || b["label"] != "Nhà" || b["recipient_phone"] != "0912000001" || b["recipient_name"] != nil {
		t.Fatalf("địa chỉ đầu: %d %v", st, b)
	}
	first := int64(b["delivery_address_id"].(float64))
	st, b, _ = f.call("POST", base, diaChi("Công ty", "0912000002", "2 Láng Hạ"), a.cookie)
	if st != 201 || b["is_default"] != false {
		t.Fatalf("địa chỉ hai: %d %v", st, b)
	}
	second := int64(b["delivery_address_id"].(float64))

	// Đặt mặc định đổi đúng một dòng.
	st, b, _ = f.call("POST", fmt.Sprintf("%s/%d/default", base, second), nil, a.cookie)
	if _, defs := idsOf(t, b); st != 200 || len(defs) != 1 || defs[0] != second {
		t.Fatalf("đặt mặc định: %d %v", st, b)
	}
	for i := 3; i <= 5; i++ {
		if st, b, _ = f.call("POST", base, diaChi(fmt.Sprintf("Chỗ %d", i), "0912000003", fmt.Sprintf("%d Kim Mã", i)), a.cookie); st != 201 || b["is_default"] != false {
			t.Fatalf("địa chỉ %d: %d %v", i, st, b)
		}
	}
	st, b, _ = f.call("POST", base, diaChi("Thứ sáu", "0912000006", "6 Kim Mã"), a.cookie)
	f.want("địa chỉ thứ sáu", st, b, 422, "delivery_address_limit_reached")

	// Khách khác: mọi cửa theo id trả không thấy, không lộ.
	for _, call := range []struct{ method, path string }{
		{"PUT", fmt.Sprintf("%s/%d", base, first)},
		{"POST", fmt.Sprintf("%s/%d/removal", base, first)},
		{"POST", fmt.Sprintf("%s/%d/default", base, first)},
		{"PUT", fmt.Sprintf("%s/%d", base, int64(1)<<53)},
	} {
		st, b, _ = f.call(call.method, call.path, diaChi("Lạ", "0912000009", "9 Lạ"), b2.cookie)
		f.want("id của khách khác "+call.path, st, b, 404, "delivery_address_not_found")
	}
	st, b, _ = f.call("GET", base, nil, b2.cookie)
	if ids, _ := idsOf(t, b); len(ids) != 0 {
		t.Fatalf("khách khác đọc được sổ: %v", b)
	}

	// Bỏ địa chỉ mặc định ⇒ địa chỉ thêm sớm nhất còn lại thành mặc định; bỏ rồi thì không sửa, không chọn được.
	st, b, _ = f.call("POST", fmt.Sprintf("%s/%d/removal", base, second), nil, a.cookie)
	if ids, defs := idsOf(t, b); st != 200 || len(ids) != 4 || len(defs) != 1 || defs[0] != first {
		t.Fatalf("bỏ mặc định: %d %v", st, b)
	}
	st, b, _ = f.call("PUT", fmt.Sprintf("%s/%d", base, second), diaChi("Đã bỏ", "0912000002", "2 Láng Hạ"), a.cookie)
	f.want("sửa địa chỉ đã bỏ", st, b, 404, "delivery_address_not_found")
	st, b, _ = f.call("POST", fmt.Sprintf("%s/%d/default", base, second), nil, a.cookie)
	f.want("chọn mặc định địa chỉ đã bỏ", st, b, 404, "delivery_address_not_found")
	st, b, _ = f.call("POST", fmt.Sprintf("%s/%d/removal", base, second), nil, a.cookie)
	f.want("bỏ lần hai", st, b, 404, "delivery_address_not_found")
	if st, b, _ = f.call("POST", base, diaChi("Chỗ trống", "0912000007", "7 Kim Mã"), a.cookie); st != 201 {
		t.Fatalf("bỏ một thì thêm được: %d %v", st, b)
	}

	// Sửa tại chỗ giữ cờ mặc định.
	st, b, _ = f.call("PUT", fmt.Sprintf("%s/%d", base, first), map[string]any{"label": "Nhà mới", "recipient_name": "Lan", "recipient_phone": "0912000011", "address": "11 Phố Huế"}, a.cookie)
	if st != 200 || b["address"] != "11 Phố Huế" || b["is_default"] != true || b["recipient_name"] != "Lan" {
		t.Fatalf("sửa: %d %v", st, b)
	}
	var defaults int
	f.scalar(&defaults, `SELECT count(*) FROM shop.customer_delivery_address WHERE customer_account_id = $1 AND is_default AND removed_at IS NULL`, a.id)
	if defaults != 1 {
		t.Fatalf("số địa chỉ mặc định: %d", defaults)
	}

	// Bỏ hết: mỗi lần bỏ vẫn đúng một mặc định cho tới khi sổ trống.
	st, b, _ = f.call("GET", base, nil, a.cookie)
	ids, _ := idsOf(t, b)
	for i, id := range ids {
		st, b, _ = f.call("POST", fmt.Sprintf("%s/%d/removal", base, id), nil, a.cookie)
		left, defs := idsOf(t, b)
		if st != 200 || len(left) != len(ids)-i-1 || (len(left) > 0 && len(defs) != 1) || (len(left) == 0 && len(defs) != 0) {
			t.Fatalf("bỏ %d: %d %v", id, st, b)
		}
	}
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 6 · ADR-156 điểm 10 — cửa đệm delivery-profile ghi và đọc địa chỉ mặc định.

func TestI048_TKK02_CuaDemGhiDocDiaChiMacDinh(t *testing.T) {
	f := tkSetup(t)
	a := f.register(f.phone(), "", "mat-khau-tkk02")
	base := "/customer-accounts/current/delivery-addresses"
	shim := "/customer-accounts/current/delivery-profile"
	profile := func() map[string]any {
		t.Helper()
		st, b, _ := f.call("GET", "/customer-sessions/current", nil, a.cookie)
		if st != 200 {
			t.Fatalf("hồ sơ: %d %v", st, b)
		}
		return b
	}
	if p := profile(); p["delivery_name"] != nil || p["delivery_phone"] != nil || p["delivery_address"] != nil {
		t.Fatalf("hồ sơ mới có bộ giao: %v", p)
	}
	if st, b, _ := f.call("PUT", shim, map[string]any{"delivery_name": "Lan", "delivery_phone": "0912000021", "delivery_address": "21 Hàng Bông"}, a.cookie); st != 200 {
		t.Fatalf("cửa đệm lần một: %d %v", st, b)
	}
	st, b, _ := f.call("GET", base, nil, a.cookie)
	list, _ := b["addresses"].([]any)
	if st != 200 || len(list) != 1 {
		t.Fatalf("cửa đệm không thêm địa chỉ: %d %v", st, b)
	}
	d := list[0].(map[string]any)
	if d["is_default"] != true || d["label"] != "Nhà" || d["recipient_name"] != "Lan" || d["recipient_phone"] != "0912000021" || d["address"] != "21 Hàng Bông" {
		t.Fatalf("địa chỉ do cửa đệm thêm: %v", d)
	}
	if st, b, _ = f.call("PUT", shim, map[string]any{"delivery_name": "Lan", "delivery_phone": "0912000021", "delivery_address": "22 Hàng Bông"}, a.cookie); st != 200 {
		t.Fatalf("cửa đệm lần hai: %d %v", st, b)
	}
	if ids, _ := idsOf(t, func() map[string]any { _, b, _ := f.call("GET", base, nil, a.cookie); return b }()); len(ids) != 1 {
		t.Fatalf("cửa đệm thêm dòng thay vì sửa mặc định: %v", ids)
	}
	if p := profile(); p["delivery_address"] != "22 Hàng Bông" || p["delivery_name"] != "Lan" || p["delivery_phone"] != "0912000021" {
		t.Fatalf("hồ sơ không đọc từ địa chỉ mặc định: %v", p)
	}
	// Đổi mặc định ở sổ ⇒ hồ sơ đọc theo.
	st, b, _ = f.call("POST", base, map[string]any{"label": "Công ty", "recipient_phone": "0912000023", "address": "23 Láng Hạ"}, a.cookie)
	if st != 201 {
		t.Fatalf("thêm địa chỉ hai: %d %v", st, b)
	}
	second := int64(b["delivery_address_id"].(float64))
	f.call("POST", fmt.Sprintf("%s/%d/default", base, second), nil, a.cookie)
	if p := profile(); p["delivery_address"] != "23 Láng Hạ" || p["delivery_phone"] != "0912000023" || p["delivery_name"] != nil {
		t.Fatalf("hồ sơ sau đổi mặc định: %v", p)
	}
	// Ba chuỗi rỗng ⇒ bỏ địa chỉ mặc định; địa chỉ còn lại thành mặc định; lần nữa ⇒ sổ trống, hồ sơ rỗng.
	if st, b, _ = f.call("PUT", shim, map[string]any{"delivery_name": "", "delivery_phone": "", "delivery_address": ""}, a.cookie); st != 200 {
		t.Fatalf("cửa đệm rỗng: %d %v", st, b)
	}
	if p := profile(); p["delivery_address"] != "22 Hàng Bông" {
		t.Fatalf("sau khi bỏ mặc định qua cửa đệm: %v", p)
	}
	f.call("PUT", shim, map[string]any{"delivery_name": "", "delivery_phone": "", "delivery_address": ""}, a.cookie)
	if p := profile(); p["delivery_name"] != nil || p["delivery_phone"] != nil || p["delivery_address"] != nil {
		t.Fatalf("sổ trống mà hồ sơ còn bộ giao: %v", p)
	}
}

// ---------------------------------------------------------------------------------------------------------------
// Acceptance 6b · ADR-156 *Sửa đổi 2026-12-10 (U-134)* — chủ quán biết tài khoản đã xoá.

func TestI035_TKK02_ChuQuanBietTaiKhoanDaXoa(t *testing.T) {
	f := tkSetup(t)
	u := f.unique()
	xPhone, yPhone := f.phone(), f.phone()
	x := f.register(xPhone, "x."+u+"@gmail.com", "mat-khau-tkk02")
	y := f.register(yPhone, "", "mat-khau-tkk02")
	song := f.register(f.phone(), "", "mat-khau-tkk02")
	for _, k := range []tkKhach{x, y} {
		if st, b, _ := f.call("POST", "/customer-accounts/current/deletion", map[string]any{"current_password": "mat-khau-tkk02"}, k.cookie); st != 200 {
			t.Fatalf("xoá: %d %v", st, b)
		}
	}
	list := "/customer-account-deletions"
	ack := "/customer-account-deletions/acknowledgements"

	// Người đứng quầy không mang cờ chủ quán, khách chỉ có cookie khách: cả hai bị từ chối như mọi cửa lớp chủ quán.
	st, b, _ := f.call("GET", list, nil, f.quay)
	f.want("quầy đọc danh sách", st, b, 403, "owner_only")
	st, b, _ = f.call("POST", ack, map[string]any{"customer_account_ids": []int64{x.id}}, f.quay)
	f.want("quầy ghi đã biết", st, b, 403, "owner_only")
	st, b, _ = f.call("GET", list, nil, song.cookie)
	f.want("khách đọc danh sách", st, b, 401, "unauthenticated")
	st, b, _ = f.call("POST", ack, map[string]any{"customer_account_ids": []int64{x.id}}, song.cookie)
	f.want("khách ghi đã biết", st, b, 401, "unauthenticated")

	st, b, _ = f.call("GET", list, nil, f.chu)
	rows, _ := b["deletions"].([]any)
	pos := map[int64]int{}
	for i, raw := range rows {
		r := raw.(map[string]any)
		id := int64(r["customer_account_id"].(float64))
		pos[id] = i
		if id == x.id && (r["deleted_phone"] != xPhone || r["deleted_email"] != "x."+u+"@gmail.com" || str(r["deleted_at"]) == "" || str(r["display_name"]) == "") {
			t.Fatalf("dòng đã xoá: %v", r)
		}
	}
	ix, hasX := pos[x.id]
	iy, hasY := pos[y.id]
	if st != 200 || !hasX || !hasY || iy > ix || len(rows) > 50 {
		t.Fatalf("danh sách đã xoá: %d %v", st, b)
	}
	if _, has := pos[song.id]; has {
		t.Fatal("tài khoản chưa xoá nằm trong danh sách")
	}

	for _, bad := range []any{[]int64{}, []int64{song.id}, []int64{int64(1) << 53}, nil} {
		st, b, _ = f.call("POST", ack, map[string]any{"customer_account_ids": bad}, f.chu)
		f.wantField(fmt.Sprintf("id không hợp lệ %v", bad), st, b, 400, "invalid_request", "customer_account_ids")
	}
	if st, b, _ = f.call("POST", ack, map[string]any{"customer_account_ids": []int64{x.id}}, f.chu); st != 200 {
		t.Fatalf("đã biết: %d %v", st, b)
	}
	// Hai thẻ bấm cùng id: lần sau bỏ qua, không lỗi.
	if st, b, _ = f.call("POST", ack, map[string]any{"customer_account_ids": []int64{x.id, y.id}}, f.chu); st != 200 {
		t.Fatalf("đã biết lần hai: %d %v", st, b)
	}
	var by int64
	f.scalar(&by, `SELECT p.is_owner::int * a.acknowledged_by_person_id FROM shop.deleted_customer_ack a JOIN shop.person p ON p.id = a.acknowledged_by_person_id WHERE a.customer_account_id = $1`, x.id)
	if by == 0 {
		t.Fatal("dòng đã biết không ghi người chủ quán")
	}
	st, b, _ = f.call("GET", list, nil, f.chu)
	rows, _ = b["deletions"].([]any)
	for _, raw := range rows {
		if id := int64(raw.(map[string]any)["customer_account_id"].(float64)); id == x.id || id == y.id {
			t.Fatalf("đã biết rồi vẫn hiện: %v", b)
		}
	}
}
