package khach

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/taikhoan"
	"github.com/gin-gonic/gin"
)

type t278Verifier map[string]google.Claims

func (v t278Verifier) Verify(_ context.Context, credential string) (google.Claims, error) {
	c, ok := v[credential]
	if !ok {
		return google.Claims{}, errors.New("unverified token")
	}
	return c, nil
}

type t278Fixture struct {
	ctx                   context.Context
	customer              *Service
	worker                *taikhoan.Service
	router                *gin.Engine
	mail                  *testMailer
	claims                t278Verifier
	suffix, ownerCookie   string
	ownerID, ownerAccount int64
}
type t278Response struct {
	status  int
	body    map[string]any
	cookies map[string]*http.Cookie
}

func (r t278Response) id(key string) int64 { n, _ := r.body[key].(float64); return int64(n) }
func (r t278Response) code() string        { s, _ := r.body["code"].(string); return s }
func t278Setup(t *testing.T) *t278Fixture {
	t.Helper()
	ctx, s, m := testService(t)
	suffix := fmt.Sprint(time.Now().UnixNano())
	staff := taikhoan.NewService(s.pool, m)
	claims := t278Verifier{"guest": {Sub: "guest-" + suffix, Email: "guest." + suffix + "@quan.test", Name: "Guest " + suffix}, "other": {Sub: "other-" + suffix, Email: "other." + suffix + "@quan.test", Name: "Other " + suffix}, "fresh": {Sub: "fresh-" + suffix, Email: "fresh." + suffix + "@quan.test", Name: "Fresh " + suffix}}
	s.WithGoogle("test-client", claims).WithWorkAccess(staff)
	r := gin.New()
	r.Use(middleware.CungNguon("https://quan.test"))
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(s.pool)))
	taikhoan.Routes(r, staff)
	Routes(r, s)
	f := &t278Fixture{ctx: ctx, customer: s, worker: staff, router: r, mail: m, claims: claims, suffix: suffix}
	email := "owner." + suffix + "@quan.test"
	account, err := taikhoan.KhoiTaoChuQuan(ctx, s.pool, taikhoan.ChuQuanMoi{Email: email, DisplayName: "Owner " + suffix, Password: "owner-password-123"})
	if err != nil {
		t.Fatal(err)
	}
	f.ownerID, f.ownerAccount = account.PersonID, account.AccountID
	logged := f.call("POST", "/sessions", nil, map[string]any{"identifier": email, "password": "owner-password-123"})
	if logged.status != 201 || logged.cookies[taikhoan.CookiePhien] == nil {
		t.Fatalf("owner login: %+v", logged)
	}
	f.ownerCookie = logged.cookies[taikhoan.CookiePhien].Value
	return f
}
func (f *t278Fixture) call(method, path string, cookies map[string]string, body any) t278Response {
	var b bytes.Buffer
	if body != nil {
		_ = json.NewEncoder(&b).Encode(body)
	}
	request := httptest.NewRequest(method, "https://quan.test"+path, &b).WithContext(f.ctx)
	request.Header.Set("Origin", "https://quan.test")
	if body != nil {
		request.Header.Set("Content-Type", "application/json")
	}
	for name, value := range cookies {
		request.AddCookie(&http.Cookie{Name: name, Value: value})
	}
	response := httptest.NewRecorder()
	f.router.ServeHTTP(response, request)
	out := t278Response{status: response.Code, body: map[string]any{}, cookies: map[string]*http.Cookie{}}
	_ = json.Unmarshal(response.Body.Bytes(), &out.body)
	for _, c := range response.Result().Cookies() {
		out.cookies[c.Name] = c
	}
	return out
}
func (f *t278Fixture) ownerCookies() map[string]string {
	return map[string]string{taikhoan.CookiePhien: f.ownerCookie}
}
func (f *t278Fixture) google(credential string, atCounter bool) t278Response {
	return f.call("POST", "/sessions/google", nil, map[string]any{"credential": credential, "tai_quay": atCounter})
}
func (f *t278Fixture) guest(t *testing.T, credential string) t278Response {
	t.Helper()
	r := f.google(credential, false)
	if r.status != 201 || r.body["space"] != "khach" || r.cookies[authz.CookieKhach] == nil {
		t.Fatalf("guest: %+v", r)
	}
	return r
}
func (f *t278Fixture) grant(customer int64, body any) t278Response {
	return f.call("POST", fmt.Sprintf("/customer-accounts/%d/work-access", customer), f.ownerCookies(), body)
}
func t278Want(t *testing.T, r t278Response, status int, code string) {
	t.Helper()
	if r.status != status || code != "" && r.code() != code {
		t.Fatalf("status/code want %d/%s, got %+v", status, code, r)
	}
}

func TestI037_GoogleGuestCannotCreateWorkIdentityOrCounter(t *testing.T) {
	f := t278Setup(t)
	r := f.guest(t, "guest")
	if r.cookies[taikhoan.CookiePhien] != nil {
		t.Fatal("guest received worker cookie")
	}
	var n int
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT count(*) FROM account WHERE email=$1`, f.claims["guest"].Email).Scan(&n); err != nil || n != 0 {
		t.Fatalf("unexpected worker account %d: %v", n, err)
	}
	denied := f.google("fresh", true)
	t278Want(t, denied, 403, "work_access_required")
	if len(denied.cookies) != 0 {
		t.Fatal("counter-denied request set a session cookie")
	}
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT count(*) FROM customer_account WHERE email=$1`, f.claims["fresh"].Email).Scan(&n); err != nil || n != 0 {
		t.Fatalf("counter denial created customer %d: %v", n, err)
	}
	t278Want(t, f.google("invalid", false), 401, "google_token_invalid")
}
func TestI037_OwnerGrantGoogleOnlySessionAndCounter(t *testing.T) {
	f := t278Setup(t)
	guest := f.guest(t, "guest")
	id := guest.id("customer_account_id")
	path := fmt.Sprintf("/customer-accounts/%d/work-access", id)
	guestCookies := map[string]string{authz.CookieKhach: guest.cookies[authz.CookieKhach].Value}
	t278Want(t, f.call("GET", "/customer-accounts", nil, nil), 401, "unauthenticated")
	t278Want(t, f.call("POST", path, guestCookies, map[string]any{"role_code": "quay"}), 401, "unauthenticated")
	t278Want(t, f.grant(id, map[string]any{"role_code": "owner"}), 400, "invalid_request")
	linked := f.grant(id, map[string]any{"role_code": "quay"})
	t278Want(t, linked, 200, "")
	var passwords int
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT count(*) FROM account_password WHERE account_id=$1`, linked.id("account_id")).Scan(&passwords); err != nil || passwords != 0 {
		t.Fatalf("Google-only password: %d %v", passwords, err)
	}
	listed := f.call("GET", "/customer-accounts", f.ownerCookies(), nil)
	t278Want(t, listed, 200, "")
	if rows, ok := listed.body["customers"].([]any); !ok || len(rows) == 0 {
		t.Fatalf("list: %+v", listed)
	}
	out := f.google("guest", false)
	t278Want(t, out, 201, "")
	if out.body["space"] != "nguoi_lam" || out.body["role_code"] != "quay" || out.body["must_change_password"] != false || out.id("counter_duty_id") != 0 {
		t.Fatalf("worker session: %+v", out)
	}
	cookie := out.cookies[taikhoan.CookiePhien]
	if cookie == nil || out.cookies[authz.CookieKhach] != nil || !cookie.HttpOnly || !cookie.Secure || cookie.SameSite != http.SameSiteStrictMode {
		t.Fatalf("cookie boundary: %+v", out.cookies)
	}
	workerCookies := map[string]string{taikhoan.CookiePhien: cookie.Value}
	current := f.call("GET", "/sessions/current", workerCookies, nil)
	t278Want(t, current, 200, "")
	if current.body["must_change_password"] != false || current.id("person_id") != linked.id("person_id") {
		t.Fatalf("Google-only current: %+v", current)
	}
	t278Want(t, f.call("GET", "/customer-accounts", workerCookies, nil), 403, "owner_only")
	t278Want(t, f.call("GET", "/sessions/current", guestCookies, nil), 401, "unauthenticated")
	atCounter := f.google("guest", true)
	t278Want(t, atCounter, 201, "")
	if atCounter.id("counter_duty_id") <= 0 {
		t.Fatalf("Google worker cannot start duty: %+v", atCounter)
	}
	var person int64
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT person_id FROM counter_duty WHERE id=$1 AND ended_at IS NULL`, atCounter.id("counter_duty_id")).Scan(&person); err != nil || person != linked.id("person_id") {
		t.Fatalf("wrong duty person %d: %v", person, err)
	}
	customerOnly := f.call("POST", "/customer-sessions/google", nil, map[string]any{"credential": "guest"})
	t278Want(t, customerOnly, 201, "")
	if customerOnly.cookies[authz.CookieKhach] == nil || customerOnly.cookies[taikhoan.CookiePhien] != nil || customerOnly.id("customer_account_id") != id {
		t.Fatalf("customer endpoint changed space: %+v", customerOnly)
	}
}
func TestI037_ExplicitOwnerBindingAndInactiveAccount(t *testing.T) {
	f := t278Setup(t)
	c := f.claims["guest"]
	c.Email = "owner." + f.suffix + "@quan.test"
	f.claims["guest"] = c
	guest := f.guest(t, "guest")
	linked := f.grant(guest.id("customer_account_id"), map[string]any{"existing_account_id": f.ownerAccount})
	t278Want(t, linked, 200, "")
	out := f.google("guest", false)
	t278Want(t, out, 201, "")
	if out.body["is_owner"] != true || out.id("person_id") != f.ownerID {
		t.Fatalf("owner binding: %+v", out)
	}
	other := f.guest(t, "other")
	t278Want(t, f.grant(other.id("customer_account_id"), map[string]any{"existing_account_id": f.ownerAccount}), 409, "google_identity_taken")
}
func TestI037_GrantCollisionDoesNotAutoBindOrLeaveOrphans(t *testing.T) {
	f := t278Setup(t)
	guest := f.guest(t, "guest")
	pending := f.call("POST", "/accounts", nil, map[string]any{"email": f.claims["guest"].Email, "display_name": "Collision " + f.suffix, "password": "password-123"})
	t278Want(t, pending, 201, "")
	t278Want(t, f.grant(guest.id("customer_account_id"), map[string]any{"existing_account_id": pending.id("account_id")}), 409, "account_not_active")
	t278Want(t, f.grant(guest.id("customer_account_id"), map[string]any{"role_code": "quay"}), 409, "email_taken")
	var links, people int
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT (SELECT count(*) FROM account_google_identity ag JOIN customer_google_identity cg ON cg.id=ag.customer_google_identity_id WHERE cg.customer_account_id=$1), (SELECT count(*) FROM person WHERE display_name=$2)`, guest.id("customer_account_id"), f.claims["guest"].Name).Scan(&links, &people); err != nil || links != 0 || people != 0 {
		t.Fatalf("collision left links/people %d/%d: %v", links, people, err)
	}
}
func TestI037_ConcurrentGrantHasOneAccountAndRejectsDifferentTarget(t *testing.T) {
	f := t278Setup(t)
	guest := f.guest(t, "guest")
	id := guest.id("customer_account_id")
	const n = 4
	results := make([]t278Response, n)
	var wg sync.WaitGroup
	for i := range results {
		wg.Add(1)
		go func(i int) { defer wg.Done(); results[i] = f.grant(id, map[string]any{"role_code": "gap_banh"}) }(i)
	}
	wg.Wait()
	var account int64
	for _, r := range results {
		t278Want(t, r, 200, "")
		if account == 0 {
			account = r.id("account_id")
		}
		if r.id("account_id") != account {
			t.Fatalf("duplicate grant accounts: %+v", results)
		}
	}
	var accounts, people, links int
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT (SELECT count(*) FROM account WHERE email=$1), (SELECT count(*) FROM person WHERE display_name=$2), (SELECT count(*) FROM account_google_identity WHERE account_id=$3)`, f.claims["guest"].Email, f.claims["guest"].Name, account).Scan(&accounts, &people, &links); err != nil || accounts != 1 || people != 1 || links != 1 {
		t.Fatalf("grant race %d/%d/%d: %v", accounts, people, links, err)
	}
	t278Want(t, f.grant(id, map[string]any{"existing_account_id": f.ownerAccount}), 409, "google_identity_taken")
}
func TestI037_GoogleLockRevokesSessionAndPreservesTemporaryPassword(t *testing.T) {
	f := t278Setup(t)
	guest := f.guest(t, "guest")
	linked := f.grant(guest.id("customer_account_id"), map[string]any{"role_code": "gap_banh"})
	t278Want(t, linked, 200, "")
	worker := f.google("guest", false)
	t278Want(t, worker, 201, "")
	path := fmt.Sprintf("/accounts/%d", linked.id("account_id"))
	t278Want(t, f.call("POST", path+"/lock", f.ownerCookies(), nil), 200, "")
	denied := f.google("guest", false)
	t278Want(t, denied, 409, "account_not_active")
	if len(denied.cookies) != 0 {
		t.Fatal("locked account got fallback cookie")
	}
	t278Want(t, f.call("GET", "/sessions/current", map[string]string{taikhoan.CookiePhien: worker.cookies[taikhoan.CookiePhien].Value}, nil), 401, "unauthenticated")
	t278Want(t, f.call("POST", path+"/unlock", f.ownerCookies(), map[string]any{"temporary_password": "temporary-123"}), 200, "")
	temporary := f.google("guest", false)
	t278Want(t, temporary, 201, "")
	if temporary.body["must_change_password"] != true {
		t.Fatalf("Google bypassed temporary password: %+v", temporary)
	}
	current := f.call("GET", "/sessions/current", map[string]string{taikhoan.CookiePhien: temporary.cookies[taikhoan.CookiePhien].Value}, nil)
	t278Want(t, current, 200, "")
	if current.body["must_change_password"] != true {
		t.Fatal("current lost temporary-password flag")
	}
}
func TestI037_CustomerSelfLinkRequiresConfirmedEmailAndOwnSession(t *testing.T) {
	f := t278Setup(t)
	email := "password." + f.suffix + "@quan.test"
	profile, token, err := f.customer.register(f.ctx, Registration{Email: email, DisplayName: "Password", Password: "customer-password-123"})
	if err != nil {
		t.Fatal(err)
	}
	f.claims["password"] = google.Claims{Sub: "password-" + f.suffix, Email: email, Name: "Password"}
	cookies := map[string]string{authz.CookieKhach: token}
	path := "/customer-accounts/current/google-link"
	t278Want(t, f.call("POST", path, nil, map[string]any{"credential": "password"}), 401, "unauthenticated")
	t278Want(t, f.call("POST", path, f.ownerCookies(), map[string]any{"credential": "password"}), 401, "unauthenticated")
	t278Want(t, f.call("POST", path, cookies, map[string]any{"credential": "password"}), 409, "google_email_mismatch")
	confirmLast(t, f.ctx, f.customer, f.mail)
	t278Want(t, f.google("password", false), 409, "email_taken")
	t278Want(t, f.call("POST", path, cookies, map[string]any{"credential": "other"}), 409, "google_email_mismatch")
	for i := 0; i < 2; i++ {
		linked := f.call("POST", path, cookies, map[string]any{"credential": "password"})
		t278Want(t, linked, 200, "")
		if linked.id("customer_account_id") != profile.AccountID {
			t.Fatal("self-link changed account")
		}
	}
	out := f.google("password", false)
	t278Want(t, out, 201, "")
	if out.id("customer_account_id") != profile.AccountID {
		t.Fatal("self-link lost customer identity")
	}
	_ = f.guest(t, "other")
	c := f.claims["other"]
	c.Email = email
	f.claims["taken"] = c
	t278Want(t, f.call("POST", path, cookies, map[string]any{"credential": "taken"}), 409, "google_identity_taken")
}

func TestI037_GrantRejectsAmbiguousOrNullRequestBeforeWriting(t *testing.T) {
	f := t278Setup(t)
	guest := f.guest(t, "guest")
	for _, body := range []map[string]any{
		{"existing_account_id": f.ownerAccount, "role_code": ""},
		{"existing_account_id": nil, "role_code": "quay"},
		{"role_code": "quay", "person_id": nil},
		{"role_code": "quay", "person_id": 0},
		{"existing_account_id": f.ownerAccount, "person_id": nil},
	} {
		t278Want(t, f.grant(guest.id("customer_account_id"), body), 400, "invalid_request")
	}
	var n int
	if err := f.customer.pool.QueryRow(f.ctx, `SELECT count(*) FROM account_google_identity ag JOIN customer_google_identity cg ON cg.id=ag.customer_google_identity_id WHERE cg.customer_account_id=$1`, guest.id("customer_account_id")).Scan(&n); err != nil || n != 0 {
		t.Fatalf("invalid body wrote link %d: %v", n, err)
	}
}
