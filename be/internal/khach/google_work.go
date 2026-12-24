package khach

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/taikhoan"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

func (s *Service) WithWorkAccess(work *taikhoan.Service) *Service { s.workAccess = work; return s }

type sharedGoogleResult struct {
	Space    string
	Customer Profile
	Worker   taikhoan.Session
}

func (s *Service) checkedGoogle(ctx context.Context, credential string) (google.Claims, error) {
	if s.googleClientID == "" {
		return google.Claims{}, fail(apierr.CodeGoogleLoginDisabled)
	}
	if s.googleVerifier == nil {
		return google.Claims{}, fail(apierr.CodeGoogleTokenInvalid)
	}
	claims, err := s.googleVerifier.Verify(ctx, credential)
	if err != nil || strings.TrimSpace(claims.Sub) == "" || utf8.RuneCountInString(claims.Sub) > 255 {
		return google.Claims{}, fail(apierr.CodeGoogleTokenInvalid)
	}
	return claims, nil
}
func (s *Service) sharedGoogle(ctx context.Context, credential string, atCounter bool) (sharedGoogleResult, string, error) {
	var out sharedGoogleResult
	claims, err := s.checkedGoogle(ctx, credential)
	if err != nil {
		return out, "", err
	}
	if s.workAccess == nil {
		return out, "", fail(apierr.CodeGoogleLoginDisabled)
	}
	worker, token, found, err := s.workAccess.LoginGoogleSubject(ctx, claims.Sub, atCounter)
	if err != nil {
		return out, "", err
	}
	if found {
		return sharedGoogleResult{Space: "nguoi_lam", Worker: worker}, token, nil
	}
	if atCounter {
		return out, "", fail(apierr.CodeWorkAccessRequired)
	}
	customer, token, err := s.loginGoogle(ctx, credential)
	return sharedGoogleResult{Space: "khach", Customer: customer}, token, err
}

// linkOwnGoogle yêu cầu cả phiên khách lẫn Gmail đã xác nhận; không tự nối chỉ bằng email ở cửa đăng nhập.
func (s *Service) linkOwnGoogle(ctx context.Context, token, credential string) (Profile, error) {
	var out Profile
	claims, err := s.checkedGoogle(ctx, credential)
	if err != nil {
		return out, err
	}
	err = authz.RunAs(ctx, s.pool, authz.Caller{CustomerToken: token}, GanGoogle, func(tx pgx.Tx, granted authz.Granted) error {
		r := repo(tx)
		var err error
		out, err = r.profile(ctx, granted.CustomerAccountID)
		if err != nil {
			return err
		}
		if out.Email == nil || !strings.EqualFold(strings.TrimSpace(claims.Email), *out.Email) {
			return fail(apierr.CodeGoogleEmailMismatch)
		}
		current, err := r.GoogleIdentity(ctx, granted.CustomerAccountID)
		if err == nil {
			if current.GoogleSubCode == claims.Sub {
				return nil
			}
			return fail(apierr.CodeGoogleIdentityTaken)
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		linked, err := r.GoogleAccount(ctx, claims.Sub)
		if err == nil {
			if linked == granted.CustomerAccountID {
				return nil
			}
			return fail(apierr.CodeGoogleIdentityTaken)
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		return r.linkGoogle(ctx, granted.CustomerAccountID, claims.Sub)
	})
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" && (pg.ConstraintName == "customer_google_identity_account_key" || pg.ConstraintName == "customer_google_identity_sub_key") {
		err = fail(apierr.CodeGoogleIdentityTaken)
	}
	return out, err
}
