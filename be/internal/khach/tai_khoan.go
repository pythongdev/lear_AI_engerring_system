package khach

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/dinhdanh"
	"banhcuon/be/internal/taikhoan"
	"github.com/jackc/pgx/v5"
)

// Reauth là phần xác thực lại của đổi số, đổi Gmail và xoá (ADR-156 điểm 7): gửi đúng một trong hai.
type Reauth struct {
	Password *string `json:"current_password"`
	Google   *string `json:"google_credential"`
}

// proof là kết quả kiểm token Google, làm trước giao dịch để không giữ khoá tài khoản trong lúc gọi ra ngoài.
type proof struct {
	password *string
	google   bool
	sub      string
}

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

func (s *Service) prove(ctx context.Context, in Reauth) (proof, error) {
	if (in.Password == nil) == (in.Google == nil) {
		return proof{}, invalid("current_password")
	}
	p := proof{password: in.Password, google: in.Google != nil}
	if p.google && s.googleClientID != "" && s.googleVerifier != nil {
		if c, err := s.googleVerifier.Verify(ctx, *in.Google); err == nil && strings.TrimSpace(c.Sub) != "" {
			p.sub = c.Sub
		}
	}
	return p, nil
}

// check chạy trong giao dịch của cửa, sau khi authz đã khoá dòng tài khoản: tài khoản có mật khẩu phải gõ mật khẩu;
// tài khoản tạo bằng nút Google phải gửi ID token của đúng sub đang nối.
func (p proof) check(ctx context.Context, r repository, id int64) error {
	hash, err := r.MatKhau(ctx, id)
	if err == nil {
		if p.password == nil {
			return invalid("current_password")
		}
		if !taikhoan.VerifyPassword(*p.password, hash) {
			return fail(apierr.CodeLoginFailed)
		}
		return nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return err
	}
	if !p.google {
		return invalid("google_credential")
	}
	sub, err := r.GoogleSub(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return fail(apierr.CodeGoogleTokenInvalid)
	}
	if err != nil {
		return err
	}
	if p.sub == "" || p.sub != sub {
		return fail(apierr.CodeGoogleTokenInvalid)
	}
	return nil
}

// ADR-156 điểm 4: không mật khẩu, không kiểm trùng.
func (s *Service) rename(ctx context.Context, token, name string) (Profile, error) {
	name = strings.TrimSpace(name)
	if name == "" || utf8.RuneCountInString(name) > 100 {
		return Profile{}, invalid("display_name")
	}
	var out Profile
	err := s.run(ctx, token, DoiTen, func(r repository, g authz.Granted) error {
		if err := r.coVet(ctx, DoiTen.Code, func() error {
			return r.rename(ctx, g.CustomerAccountID, name)
		}); err != nil {
			return err
		}
		var err error
		out, err = r.profile(ctx, g.CustomerAccountID)
		return err
	})
	return out, err
}

// ADR-156 điểm 5: có hiệu lực ngay; trùng số của tài khoản chưa xoá khác ⇒ phone_taken từ customer_account_phone_key.
func (s *Service) changePhone(ctx context.Context, token, raw string, in Reauth) (Profile, error) {
	if strings.TrimSpace(raw) == "" {
		return Profile{}, invalid("phone")
	}
	kind, phone, err := dinhdanh.ChuanHoa(raw)
	if err != nil || kind != dinhdanh.DienThoai {
		return Profile{}, apierr.Error{Code: apierr.CodeIdentifierInvalid, Field: "phone"}
	}
	p, err := s.prove(ctx, in)
	if err != nil {
		return Profile{}, err
	}
	var out Profile
	err = s.run(ctx, token, DoiSo, func(r repository, g authz.Granted) error {
		if err := p.check(ctx, r, g.CustomerAccountID); err != nil {
			return err
		}
		if err := r.coVet(ctx, DoiSo.Code, func() error {
			return r.writePhone(ctx, g.CustomerAccountID, phone)
		}); err != nil {
			return err
		}
		var err error
		out, err = r.profile(ctx, g.CustomerAccountID)
		return err
	})
	return out, err
}

// ADR-156 điểm 6: Gmail mới vào pending_email, mã 24 giờ, thư gửi sau khi giao dịch xong; Gmail cũ vẫn đăng nhập.
// Gõ đúng Gmail đang dùng ⇒ bỏ Gmail chờ.
func (s *Service) changeEmail(ctx context.Context, token, raw string, in Reauth) (Profile, error) {
	if strings.TrimSpace(raw) == "" {
		return Profile{}, invalid("email")
	}
	kind, email, err := dinhdanh.ChuanHoa(raw)
	if err != nil || kind != dinhdanh.Thu {
		return Profile{}, apierr.Error{Code: apierr.CodeIdentifierInvalid, Field: "email"}
	}
	p, err := s.prove(ctx, in)
	if err != nil {
		return Profile{}, err
	}
	var out Profile
	var verification string
	err = s.run(ctx, token, DoiGmail, func(r repository, g authz.Granted) error {
		id := g.CustomerAccountID
		if err := p.check(ctx, r, id); err != nil {
			return err
		}
		a, err := r.Doc(ctx, id)
		if err != nil {
			return err
		}
		if a.Email.Valid && a.Email.String == email {
			if a.PendingEmail.Valid {
				if err = r.coVet(ctx, DoiGmail.Code, func() error {
					return r.writePendingEmail(ctx, id, "")
				}); err != nil {
					return err
				}
			}
			out, err = r.profile(ctx, id)
			return err
		}
		if _, err = r.DinhDanh(ctx, text(email)); err == nil {
			return fail(apierr.CodeEmailTaken)
		} else if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		n, err := r.DemXacNhan(ctx, id)
		if err != nil {
			return err
		}
		if n >= 3 {
			return fail(apierr.CodeVerificationRateLimited)
		}
		if err = r.coVet(ctx, DoiGmail.Code, func() error {
			return r.writePendingEmail(ctx, id, email)
		}); err != nil {
			return err
		}
		var hash []byte
		if verification, hash, err = taikhoan.NewToken(); err != nil {
			return err
		}
		if err = r.verificationCode(ctx, id, email, hash); err != nil {
			return err
		}
		out, err = r.profile(ctx, id)
		return err
	})
	if err != nil {
		return Profile{}, err
	}
	if verification != "" {
		s.sendVerification(ctx, email, verification)
	}
	return out, nil
}

// ADR-156 điểm 1–3: một giao dịch dời số và Gmail sang deleted_*, nhả sub Google, khép mọi phiên. Sổ địa chỉ,
// yêu thích, mật khẩu băm và đơn cũ ở nguyên.
func (s *Service) deleteAccount(ctx context.Context, token string, in Reauth) error {
	p, err := s.prove(ctx, in)
	if err != nil {
		return err
	}
	return s.run(ctx, token, XoaTaiKhoan, func(r repository, g authz.Granted) error {
		id := g.CustomerAccountID
		if err := p.check(ctx, r, id); err != nil {
			return err
		}
		if err := r.coVet(ctx, XoaTaiKhoan.Code, func() error {
			if err := r.XoaLienHe(ctx, id); err != nil {
				return err
			}
			return r.NhaGoogle(ctx, id)
		}); err != nil {
			return err
		}
		return r.end(ctx, id, 0, 0, "xoa_tai_khoan")
	})
}
