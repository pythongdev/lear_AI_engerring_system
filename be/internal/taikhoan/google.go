package taikhoan

import (
	"context"
	"errors"
	"strings"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/dinhdanh"
	"banhcuon/be/internal/google"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// Google của người làm (ADR-183). Mọi cửa ở đây khoá dòng account TRƯỚC rồi mới đọc hay sửa liên kết; làm ngược là
// deadlock với cửa duyệt (T-567 C15).

// displayNameMax là trần của account.requested_display_name (migration 20261210120000).
const displayNameMax = 100

// errGoogleChanged: liên kết đổi chủ giữa lúc tra và lúc khoá tài khoản ⇒ tra lại từ đầu.
var errGoogleChanged = errors.New("liên kết Google vừa đổi")

// WithGoogle đặt bộ kiểm trước khi service nhận yêu cầu.
func (s *Service) WithGoogle(clientID string, verifier google.Verifier) *Service {
	s.googleClientID = strings.TrimSpace(clientID)
	s.googleVerifier = verifier
	return s
}

func (s *Service) googleClaims(ctx context.Context, credential string) (google.Claims, error) {
	if s.googleClientID == "" || s.googleVerifier == nil {
		return google.Claims{}, fail(apierr.CodeGoogleLoginDisabled)
	}
	claims, err := s.googleVerifier.Verify(ctx, credential)
	if err != nil || strings.TrimSpace(claims.Sub) == "" || utf8.RuneCountInString(claims.Sub) > 255 {
		return google.Claims{}, fail(apierr.CodeGoogleTokenInvalid)
	}
	return claims, nil
}

// loginGoogle trả mã phiên rỗng khi Google chưa gắn đâu và vừa thành một yêu cầu chờ duyệt.
func (s *Service) loginGoogle(ctx context.Context, credential string, atCounter bool) (Session, string, error) {
	claims, err := s.googleClaims(ctx, credential)
	if err != nil {
		return Session{}, "", err
	}
	// unknown: chính lời gọi này đã thấy Google chưa gắn đâu. Lượt tra lại mà gặp yêu cầu chờ duyệt thì đó là lần bấm
	// song song đã thắng, và cả hai lần bấm đều là "đã gửi yêu cầu".
	unknown := false
	attempt := func() (Session, string, error) {
		var out Session
		var token string
		err := authz.Run(ctx, s.pool, 0, Google, func(tx pgx.Tx) error {
			r := newRepository(tx)
			id, err := r.taiKhoanCuaSub(ctx, claims.Sub)
			if err != nil {
				return err
			}
			if id == 0 {
				unknown = true
				return requestAccount(ctx, r, claims)
			}
			a, err := r.DocTaiKhoan(ctx, id)
			if err != nil {
				return err
			}
			now, err := r.taiKhoanCuaSub(ctx, claims.Sub)
			if err != nil {
				return err
			}
			if now != id {
				return errGoogleChanged
			}
			switch a.Status {
			case "hoat_dong":
				out, token, err = openSession(ctx, tx, r, a, atCounter, Google.Code)
				return err
			case "cho_duyet":
				if unknown {
					return nil
				}
				return fail(apierr.CodeAccountPending)
			default:
				return fail(apierr.CodeAccountNotActive)
			}
		})
		return out, token, err
	}
	for tries := 1; ; tries++ {
		out, token, err := attempt()
		if err == nil {
			return out, token, nil
		}
		if tries == 3 || !raced(err) {
			if errors.Is(err, errGoogleChanged) {
				err = fail(apierr.CodeAccountNotActive)
			}
			return Session{}, "", err
		}
	}
}

// raced: hai lần bấm cùng lúc va ở Gmail hoặc ở sub; giao dịch thua đã lùi hết nên tra lại được. Gmail của một tài
// khoản khác thật thì lượt sau va lại đúng chỗ ấy và email_taken đi ra ngoài.
func raced(err error) bool {
	var pg *pgconn.PgError
	return errors.Is(err, errGoogleChanged) || errors.As(err, &pg) && pg.Code == "23505" &&
		(pg.ConstraintName == "account_email_key" || pg.ConstraintName == "account_google_identity_sub_key")
}

// requestAccount tạo tài khoản chờ duyệt cùng liên kết trong một giao dịch: cùng created_at nên không phải một lần sửa.
func requestAccount(ctx context.Context, r repository, claims google.Claims) error {
	kind, email, err := dinhdanh.ChuanHoa(claims.Email)
	if err != nil || kind != dinhdanh.Thu {
		return fail(apierr.CodeGoogleTokenInvalid)
	}
	name := strings.TrimSpace(claims.Name)
	if name == "" {
		name, _, _ = strings.Cut(email, "@")
	}
	if utf8.RuneCountInString(name) > displayNameMax {
		name = strings.TrimSpace(string([]rune(name)[:displayNameMax]))
	}
	id, err := r.ThemTaiKhoan(ctx, themTaiKhoanParams{Email: nullableText(email), RequestedDisplayName: name})
	if err != nil {
		return err
	}
	return r.ganSub(ctx, id, claims.Sub)
}

// confirmPassword kiểm lại mật khẩu của chính chủ, đếm sai chung bộ đếm với đăng nhập (ADR-109 điểm 5, T-567 C12).
func (s *Service) confirmPassword(ctx context.Context, r repository, id int64, password string, missing apierr.Code) error {
	pw, err := r.DocMatKhau(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return fail(missing)
	}
	if err != nil {
		return err
	}
	if s.blocked(id) {
		return fail(apierr.CodeLoginTemporarilyBlocked)
	}
	if !verifyPassword(password, pw.PasswordHash) {
		s.failed(id)
		return fail(apierr.CodeInvalidCredentials)
	}
	s.success(id)
	return nil
}

func (s *Service) linkGoogle(ctx context.Context, person int64, token, credential, password string) error {
	if person <= 0 { // Chưa đăng nhập thì không tốn một lượt kiểm chữ ký.
		return fail(apierr.CodeUnauthenticated)
	}
	claims, err := s.googleClaims(ctx, credential)
	if err != nil {
		return err
	}
	return authz.Run(ctx, s.pool, person, GanGoogle, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, _, err := active(ctx, r, token, person)
		if err != nil {
			return err
		}
		if err = s.confirmPassword(ctx, r, a.ID, password, apierr.CodePasswordNotSet); err != nil {
			return err
		}
		mine, err := r.subCuaTaiKhoan(ctx, a.ID)
		if err != nil {
			return err
		}
		if mine == claims.Sub {
			return nil
		}
		if mine != "" {
			return fail(apierr.CodeGoogleIdentityTaken)
		}
		if err = releaseRequest(ctx, tx, r, claims.Sub); err != nil {
			return err
		}
		return vongdoi.CoVet(ctx, tx, GanGoogle.Code, func() error { return r.ganSub(ctx, a.ID, claims.Sub) })
	})
}

// releaseRequest nhả sub khỏi yêu cầu chờ duyệt hay đã bị từ chối của chính người ấy (ADR-183 điểm 5). Sub ở tài
// khoản đã duyệt, kể cả vừa được duyệt trong lúc chờ khoá, thì từ chối.
func releaseRequest(ctx context.Context, tx pgx.Tx, r repository, sub string) error {
	id, err := r.taiKhoanCuaSub(ctx, sub)
	if err != nil || id == 0 {
		return err
	}
	// Đọc không khoá trước: tài khoản đã duyệt thì từ chối ngay. Khoá nó ở đây là giữ khoá ngược chiều với cửa của
	// chủ quán (khoá chủ quán rồi tới người làm), hai bên chờ nhau thành deadlock.
	status, err := r.TrangThaiTaiKhoan(ctx, id)
	if err != nil {
		return err
	}
	if status != "cho_duyet" && status != "tu_choi" {
		return fail(apierr.CodeGoogleIdentityTaken)
	}
	held, err := r.DocTaiKhoan(ctx, id)
	if err != nil {
		return err
	}
	now, err := r.taiKhoanCuaSub(ctx, sub)
	if err != nil || now == 0 {
		return err
	}
	if now != id || (held.Status != "cho_duyet" && held.Status != "tu_choi") {
		return fail(apierr.CodeGoogleIdentityTaken)
	}
	return vongdoi.CoVet(ctx, tx, GanGoogle.Code, func() error { return r.NhaSub(ctx, id) })
}

// releaseLink gỡ Google rồi kết thúc mọi phiên của tài khoản, để người gắn trộm rơi ra ngay (ADR-183 điểm 9).
func releaseLink(ctx context.Context, tx pgx.Tx, r repository, id int64, door string) error {
	sub, err := r.subCuaTaiKhoan(ctx, id)
	if err != nil {
		return err
	}
	if sub == "" {
		return fail(apierr.CodeGoogleNotLinked)
	}
	if err = vongdoi.CoVet(ctx, tx, door, func() error { return r.NhaSub(ctx, id) }); err != nil {
		return err
	}
	return endSessions(ctx, tx, r, id, 0, "go_google")
}

func (s *Service) releaseGoogle(ctx context.Context, person int64, token, password string) error {
	return authz.Run(ctx, s.pool, person, GoGoogle, func(tx pgx.Tx) error {
		r := newRepository(tx)
		a, _, err := active(ctx, r, token, person)
		if err != nil {
			return err
		}
		if err = s.confirmPassword(ctx, r, a.ID, password, apierr.CodeGoogleLastLoginWay); err != nil {
			return err
		}
		return releaseLink(ctx, tx, r, a.ID, GoGoogle.Code)
	})
}

// releaseGoogleFor là cửa của chủ quán với tài khoản người khác. Tài khoản của chính mình phải đi cửa có mật khẩu,
// nếu không thì phiên để quên trên máy quầy gỡ được Google của chủ quán.
func (s *Service) releaseGoogleFor(ctx context.Context, person, id int64, token string) error {
	return authz.Run(ctx, s.pool, person, GoGoogleHo, func(tx pgx.Tx) error {
		r := newRepository(tx)
		own, _, err := active(ctx, r, token, person)
		if err != nil {
			return err
		}
		if own.ID == id {
			return fail(apierr.CodeInvalidRequest)
		}
		a, err := r.DocTaiKhoan(ctx, id)
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodeAccountNotActive)
		}
		if err != nil {
			return err
		}
		if a.Status != "hoat_dong" && a.Status != "khoa" {
			return fail(apierr.CodeAccountNotActive)
		}
		// Chưa có mật khẩu: trigger account_google_identity_release_last_way_check từ chối, apierr dịch ra google_last_login_way.
		return releaseLink(ctx, tx, r, id, GoGoogleHo.Code)
	})
}
