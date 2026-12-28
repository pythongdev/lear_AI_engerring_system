// Package taikhoan thực hiện ADR-109 trên các cửa ghi có quyền và giao dịch riêng.
package taikhoan

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/dinhdanh"
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/nguoi"
	"banhcuon/be/internal/vongdoi"
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"log"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

type Mailer interface {
	SendEmailVerification(context.Context, string, string) error
	SendPasswordReset(context.Context, string, string) error
}
type attempt struct {
	count int
	until time.Time
}
type Service struct {
	pool     *pgxpool.Pool
	mail     Mailer
	mu       sync.Mutex
	attempts map[int64]attempt

	googleClientID string
	googleVerifier google.Verifier
}

func NewService(pool *pgxpool.Pool, mail Mailer) *Service {
	return &Service{pool: pool, mail: mail, attempts: map[int64]attempt{}}
}

type ChuQuanMoi struct {
	Username    string `json:"-"`
	Phone       string `json:"phone"`
	Email       string `json:"email"`
	DisplayName string `json:"display_name"`
	Password    string `json:"password"`
}
type KetQua struct {
	AccountID int64  `json:"account_id"`
	Status    string `json:"status"`
	PersonID  int64  `json:"person_id,omitempty"`
}
type Session struct {
	PersonID           int64  `json:"person_id"`
	DisplayName        string `json:"display_name"`
	RoleCode           string `json:"role_code"`
	IsOwner            bool   `json:"is_owner"`
	MustChangePassword bool   `json:"must_change_password"`
	CounterDutyID      int64  `json:"counter_duty_id"`
	GoogleLinked       bool   `json:"google_linked"`
}
type Account struct {
	AccountID   int64     `json:"account_id"`
	Username    string    `json:"username"`
	Email       *string   `json:"email"`
	Phone       *string   `json:"phone"`
	DisplayName string    `json:"display_name"`
	Status      string    `json:"status"`
	RoleCode    *string   `json:"role_code"`
	PersonID    *int64    `json:"person_id"`
	CreatedAt   time.Time `json:"created_at"`

	GoogleLinked bool `json:"google_linked"`

	// Chỉ cửa danh sách của chủ quán trả lý do; null khi không bị từ chối hoặc bị từ chối trước khi có cột (ADR-183 điểm 10).
	RejectionReason *string `json:"rejection_reason"`
}

func fail(c apierr.Code) error                             { return apierr.Error{Code: c} }
func actor(ctx context.Context, tx pgx.Tx, id int64) error { return newRepository(tx).actor(ctx, id) }
func (s *Service) register(ctx context.Context, in ChuQuanMoi, owner bool) (KetQua, error) {
	var out KetQua
	phone, email, err := dinhdanh.LienHe(in.Phone, in.Email)
	if err != nil {
		return out, err
	}
	in.Phone, in.Email = phone, email
	hash, err := hashPassword(in.Password)
	if err != nil {
		return out, err
	}
	door := DangKy
	if owner {
		door = KhoiTao
	}
	err = authz.Run(ctx, s.pool, 0, door, func(tx pgx.Tx) error {
		r := newRepository(tx)
		id, err := r.ThemTaiKhoan(ctx, themTaiKhoanParams{Username: nullableText(strings.ToLower(in.Username)), Phone: nullableText(in.Phone), Email: nullableText(in.Email), RequestedDisplayName: in.DisplayName})
		if err != nil {
			return err
		}
		out = KetQua{AccountID: id, Status: "cho_duyet"}
		if owner {
			person, err := nguoi.TaoNguoi(ctx, tx, in.DisplayName, true)
			if err != nil {
				return err
			}
			if err = actor(ctx, tx, person); err != nil {
				return err
			}
			if err = vongdoi.CoVet(ctx, tx, door.Code, func() error { return r.state(ctx, id, "hoat_dong", person, "owner", person, "") }); err != nil {
				return err
			}
			out.Status = "hoat_dong"
			out.PersonID = person
		}
		return r.password(ctx, id, hash, 0)
	})
	return out, err
}
func KhoiTaoChuQuan(ctx context.Context, pool *pgxpool.Pool, in ChuQuanMoi) (KetQua, error) {
	return NewService(pool, nil).register(ctx, in, true)
}
func (s *Service) blocked(id int64) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	a := s.attempts[id]
	if !a.until.IsZero() && !time.Now().Before(a.until) {
		delete(s.attempts, id)
		return false
	}
	return !a.until.IsZero()
}
func (s *Service) failed(id int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	a := s.attempts[id]
	a.count++
	if a.count >= 5 {
		a.until = time.Now().Add(15 * time.Minute)
	}
	s.attempts[id] = a
}
func (s *Service) success(id int64) { s.mu.Lock(); defer s.mu.Unlock(); delete(s.attempts, id) }
func sessionResult(ctx context.Context, r repository, a account, duty int64) (Session, error) {
	p, err := r.DocNguoi(ctx, a.PersonID.Int64)
	if err != nil {
		return Session{}, err
	}
	// Tài khoản chỉ có Google không có bản mật khẩu nào ⇒ không có gì phải đổi (ADR-183 điểm 7).
	pw, err := r.DocMatKhau(ctx, a.ID)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return Session{}, err
	}
	sub, err := r.subCuaTaiKhoan(ctx, a.ID)
	if err != nil {
		return Session{}, err
	}
	return Session{p.ID, p.DisplayName, a.RoleCode.String, p.IsOwner, pw.MustChangePassword, duty, sub != ""}, nil
}
func (s *Service) login(ctx context.Context, username, password string, atCounter bool) (Session, string, error) {
	var out Session
	var token string
	_, identifier, err := dinhdanh.ChuanHoa(username)
	if err != nil {
		return out, "", err
	}
	err = authz.Run(ctx, s.pool, 0, DangNhap, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, err := r.DocTen(ctx, requiredText(identifier))
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodeLoginFailed)
		}
		if err != nil {
			return err
		}
		if a.Status != "hoat_dong" {
			return fail(apierr.CodeLoginFailed)
		}
		if s.blocked(a.ID) {
			return fail(apierr.CodeLoginTemporarilyBlocked)
		}
		pw, err := r.DocMatKhau(ctx, a.ID)
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodeLoginFailed)
		}
		if err != nil {
			return err
		}
		if !verifyPassword(password, pw.PasswordHash) {
			s.failed(a.ID)
			return fail(apierr.CodeLoginFailed)
		}
		s.success(a.ID)
		out, token, err = openSession(ctx, tx, r, account(a), atCounter, DangNhap.Code)
		return err
	})
	return out, token, err
}

// openSession là chỗ duy nhất mở phiên người làm, cho cả mật khẩu và Google: tai_quay khép khoảng người trước và mở
// khoảng người này trong cùng giao dịch (C36; ADR-109 điểm 7, ADR-183 điểm 6). Dòng account đã được khoá.
func openSession(ctx context.Context, tx pgx.Tx, r repository, a account, atCounter bool, door string) (Session, string, error) {
	fail := func(err error) (Session, string, error) { return Session{}, "", err }
	if err := actor(ctx, tx, a.PersonID.Int64); err != nil {
		return fail(err)
	}
	var duty int64
	if atCounter {
		old, err := nguoi.KhoaQuay(ctx, tx)
		if err != nil {
			return fail(err)
		}
		if old != 0 {
			if err = nguoi.KhepKhoang(ctx, tx, old, door); err != nil {
				return fail(err)
			}
		}
		duty, err = nguoi.MoKhoang(ctx, tx, a.PersonID.Int64)
		if err != nil {
			return fail(err)
		}
	}
	token, hash, err := newToken()
	if err != nil {
		return fail(err)
	}
	if err = r.MoPhien(ctx, moPhienParams{AccountID: a.ID, TokenHash: hash, CounterDutyID: nullableID(duty)}); err != nil {
		return fail(err)
	}
	out, err := sessionResult(ctx, r, a, duty)
	if err != nil {
		return fail(err)
	}
	return out, token, nil
}

// Khoá account trước, rồi đọc lại phiên: khoá/đổi mật khẩu chen vào không vượt qua kiểm tra.
func active(ctx context.Context, r repository, token string, person int64) (account, loginSession, error) {
	var a account
	var session loginSession
	row, err := r.DocPhien(ctx, tokenHash(token))
	if errors.Is(err, pgx.ErrNoRows) {
		err = fail(apierr.CodeUnauthenticated)
	}
	if err != nil {
		return a, session, err
	}
	a, err = r.DocTaiKhoan(ctx, row.AccountID)
	if err != nil {
		return a, session, err
	}
	session, err = r.DocPhien(ctx, tokenHash(token))
	if errors.Is(err, pgx.ErrNoRows) || a.PersonID.Int64 != person {
		return a, session, fail(apierr.CodeUnauthenticated)
	}
	return a, session, err
}
func (s *Service) current(ctx context.Context, person int64, token string) (Session, error) {
	var out Session
	err := authz.Read(ctx, s.pool, person, authz.NeedPerson, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, p, err := active(ctx, r, token, person)
		if err != nil {
			return err
		}
		out, err = sessionResult(ctx, r, a, p.CounterDutyID.Int64)
		return err
	})
	return out, err
}
func endSessions(ctx context.Context, tx pgx.Tx, r repository, account, session int64, reason string) error {
	return vongdoi.CoVet(ctx, tx, reason, func() error {
		return r.KetThucPhien(ctx, ketThucPhienParams{AccountID: account, Column2: session, EndReason: nullableText(reason)})
	})
}
func (s *Service) logout(ctx context.Context, person int64, token string) error {
	return authz.Run(ctx, s.pool, person, DangXuat, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, p, err := active(ctx, r, token, person)
		if err != nil {
			return err
		}
		if p.CounterDutyID.Valid {
			if err = nguoi.KhepKhoangCuaPhien(ctx, tx, p.CounterDutyID.Int64, person); err != nil {
				return err
			}
		}
		return endSessions(ctx, tx, r, a.ID, p.ID, "dang_xuat")
	})
}
func (s *Service) changePassword(ctx context.Context, person int64, token, current, next string) error {
	hash, err := hashPassword(next)
	if err != nil {
		return err
	}
	return authz.Run(ctx, s.pool, person, DoiMatKhau, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, _, err := active(ctx, r, token, person)
		if err != nil {
			return err
		}
		pw, err := r.DocMatKhau(ctx, a.ID)
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodePasswordNotSet)
		}
		if err != nil {
			return err
		}
		if !verifyPassword(current, pw.PasswordHash) {
			return fail(apierr.CodeInvalidCredentials)
		}
		if err = r.password(ctx, a.ID, hash, 0); err != nil {
			return err
		}
		return endSessions(ctx, tx, r, a.ID, 0, "doi_mat_khau")
	})
}
func (s *Service) requestReset(ctx context.Context, email string) error {
	var token, address string
	err := authz.Run(ctx, s.pool, 0, YeuCauDatLai, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, err := r.DocThu(ctx, requiredText(strings.ToLower(email)))
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return err
		}
		if a.Status != "hoat_dong" {
			return nil
		}
		n, err := r.DemThu(ctx, a.ID)
		if err != nil {
			return err
		}
		if n >= 3 {
			return nil
		}
		var hash []byte
		token, hash, err = newToken()
		if err != nil {
			return err
		}
		address = a.Email.String
		return r.TaoMa(ctx, taoMaParams{AccountID: a.ID, TokenHash: hash})
	})
	if err != nil {
		return err
	}
	if token != "" {
		if s.mail == nil {
			log.Print("không gửi được thư: chưa cấu hình SMTP")
		} else if err = s.mail.SendPasswordReset(ctx, address, token); err != nil {
			log.Print("không gửi được thư")
		}
	}
	return nil
}
func (s *Service) reset(ctx context.Context, token, password string) error {
	hash, err := hashPassword(password)
	if err != nil {
		return err
	}
	return authz.Run(ctx, s.pool, 0, DatLai, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, err := r.DocTaiKhoanMa(ctx, tokenHash(token))
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodeResetTokenInvalid)
		}
		if err != nil {
			return err
		}
		if a.Status != "hoat_dong" {
			return fail(apierr.CodeResetTokenInvalid)
		}
		code, err := r.DocMa(ctx, tokenHash(token))
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodeResetTokenInvalid)
		}
		if err != nil {
			return err
		}
		if err = actor(ctx, tx, a.PersonID.Int64); err != nil {
			return err
		}
		if err = vongdoi.CoVet(ctx, tx, DatLai.Code, func() error { return r.DungMa(ctx, code.ID) }); err != nil {
			return err
		}
		if err = r.password(ctx, a.ID, hash, 0); err != nil {
			return err
		}
		return endSessions(ctx, tx, r, a.ID, 0, "dat_lai_mat_khau")
	})
}
func (s *Service) list(ctx context.Context, person int64, status string) ([]Account, error) {
	out := []Account{}
	err := authz.Read(ctx, s.pool, person, authz.NeedOwner, func(tx pgx.Tx) error {
		rows, err := newRepository(tx).DanhSach(ctx, status)
		if err != nil {
			return err
		}
		for _, a := range rows {
			var p *int64
			var role *string
			if a.PersonID.Valid {
				v := a.PersonID.Int64
				p = &v
			}
			if a.RoleCode.Valid {
				v := a.RoleCode.String
				role = &v
			}
			out = append(out, Account{AccountID: a.ID, Username: a.Username.String, Email: textPointer(a.Email), Phone: textPointer(a.Phone), DisplayName: a.RequestedDisplayName, Status: a.Status, RoleCode: role, PersonID: p, CreatedAt: a.CreatedAt.Time, GoogleLinked: a.GoogleLinked, RejectionReason: textPointer(a.RejectionReason)})
		}
		return nil
	})
	return out, err
}

// rejectionReason: lý do bắt buộc, gọt khoảng trắng hai đầu, tối đa 500 chữ (QD-62). Ký tự NUL thì PostgreSQL không cất được.
func rejectionReason(raw string) (string, error) {
	reason := strings.TrimSpace(raw)
	if reason == "" || utf8.RuneCountInString(reason) > 500 || strings.ContainsRune(reason, 0) {
		return "", apierr.Error{Code: apierr.CodeInvalidRequest, Field: "reason"}
	}
	return reason, nil
}

// decision là thân của bốn cửa quyết định; mỗi cửa chỉ đọc ô của mình.
type decision struct {
	Role     string `json:"role_code"`
	PersonID int64  `json:"person_id"`
	Password string `json:"temporary_password"`
	Reason   string `json:"reason"`
}

func (s *Service) decide(ctx context.Context, person, id int64, action string, in decision, token string) (KetQua, error) {
	var out KetQua
	doors := map[string]authz.Door{"approval": Duyet, "rejection": TuChoi, "lock": Khoa, "unlock": MoKhoa}
	door := doors[action]
	err := authz.Run(ctx, s.pool, person, door, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, _, err := active(ctx, r, token, person); err != nil {
			return err
		}
		a, err := r.DocTaiKhoan(ctx, id)
		expected, code := "cho_duyet", apierr.CodeAccountNotPending
		if action == "lock" {
			expected, code = "hoat_dong", apierr.CodeAccountNotActive
		}
		if action == "unlock" {
			expected, code = "khoa", apierr.CodeAccountNotLocked
		}
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(code)
		}
		if err != nil {
			return err
		}
		// Cửa duyệt nhận cả tài khoản đã bị từ chối: duyệt lại là cùng một lần duyệt (ADR-183 điểm 10).
		if a.Status != expected && (action != "approval" || a.Status != "tu_choi") {
			return fail(code)
		}
		status, target, targetRole, reason := a.Status, a.PersonID.Int64, a.RoleCode.String, ""
		switch action {
		case "approval":
			switch in.Role {
			case "quay", "trang_banh", "gap_banh", "canh_don_ban":
			default:
				return fail(apierr.CodeInvalidRequest)
			}
			if err = r.conLoiVao(ctx, id); err != nil {
				return err
			}
			target = in.PersonID
			if target < 0 {
				return fail(apierr.CodeInvalidRequest)
			}
			if target > 0 {
				isOwner, err := r.personIsOwner(ctx, target)
				if err != nil {
					return err
				}
				if isOwner {
					return apierr.Error{Code: apierr.CodeAccountPersonIsOwner, Field: "person_id"}
				}
			}
			if target == 0 {
				target, err = nguoi.TaoNguoi(ctx, tx, a.RequestedDisplayName, false)
				if err != nil {
					return err
				}
			}
			status, targetRole = "hoat_dong", in.Role
		case "rejection":
			if reason, err = rejectionReason(in.Reason); err != nil {
				return err
			}
			status = "tu_choi"
		case "lock":
			status = "khoa"
		case "unlock":
			hash, err := hashPassword(in.Password)
			if err != nil {
				return err
			}
			if err = r.password(ctx, a.ID, hash, person); err != nil {
				return err
			}
			status = "hoat_dong"
		}
		if err = vongdoi.CoVet(ctx, tx, door.Code, func() error { return r.state(ctx, id, status, target, targetRole, person, reason) }); err != nil {
			return err
		}
		if action == "lock" {
			if err = endSessions(ctx, tx, r, id, 0, "khoa_tai_khoan"); err != nil {
				return err
			}
		}
		out = KetQua{id, status, target}
		return nil
	})
	return out, err
}
