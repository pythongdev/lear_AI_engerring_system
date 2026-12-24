package taikhoan

import (
	"context"
	"errors"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/nguoi"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

type GoogleCustomer struct {
	CustomerAccountID int64   `json:"customer_account_id"`
	DisplayName       string  `json:"display_name"`
	Email             string  `json:"email"`
	WorkAccountID     *int64  `json:"work_account_id"`
	WorkRoleCode      *string `json:"work_role_code"`
}
type GoogleWorkAccess struct {
	ExistingAccountID *int64 `json:"existing_account_id"`
	RoleCode          string `json:"role_code"`
	PersonID          *int64 `json:"person_id"`
}

// LoginGoogleSubject chỉ nhận subject sau khi bên gọi đã kiểm chữ ký/token Google.
// Không tra email hoặc tạo quyền. Một link tới account khoá vẫn là found=true và bị từ chối.
func (s *Service) LoginGoogleSubject(ctx context.Context, sub string, atCounter bool) (Session, string, bool, error) {
	var out Session
	var token string
	var found bool
	err := authz.Run(ctx, s.pool, 0, DangNhap, func(tx pgx.Tx) error {
		r := newRepository(tx)
		id, err := r.GoogleWorkAccount(ctx, sub)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return err
		}
		found = true
		a, err := r.DocTaiKhoan(ctx, id)
		if err != nil {
			return err
		}
		if a.Status != "hoat_dong" {
			return fail(apierr.CodeAccountNotActive)
		}
		out, token, err = openLoginSession(ctx, tx, r, a, atCounter)
		return err
	})
	return out, token, found, err
}

// openLoginSession là cùng một giao dịch C36 cho cả mật khẩu và Google đã có quyền.
func openLoginSession(ctx context.Context, tx pgx.Tx, r repository, a account, atCounter bool) (Session, string, error) {
	if err := actor(ctx, tx, a.PersonID.Int64); err != nil {
		return Session{}, "", err
	}
	var duty int64
	if atCounter {
		old, err := nguoi.KhoaQuay(ctx, tx)
		if err != nil {
			return Session{}, "", err
		}
		if old != 0 {
			if err = nguoi.KhepKhoang(ctx, tx, old, DangNhap.Code); err != nil {
				return Session{}, "", err
			}
		}
		duty, err = nguoi.MoKhoang(ctx, tx, a.PersonID.Int64)
		if err != nil {
			return Session{}, "", err
		}
	}
	token, hash, err := newToken()
	if err != nil {
		return Session{}, "", err
	}
	if err = r.MoPhien(ctx, moPhienParams{AccountID: a.ID, TokenHash: hash, CounterDutyID: nullableID(duty)}); err != nil {
		return Session{}, "", err
	}
	out, err := sessionResult(ctx, r, a, duty)
	return out, token, err
}

func (s *Service) GoogleCustomers(ctx context.Context, person int64, token string) ([]GoogleCustomer, error) {
	out := []GoogleCustomer{}
	err := authz.Read(ctx, s.pool, person, authz.NeedOwner, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, _, err := active(ctx, r, token, person); err != nil {
			return err
		}
		var err error
		out, err = r.googleCustomers(ctx)
		return err
	})
	return out, err
}

func validWorkerRole(role string) bool {
	switch role {
	case "quay", "trang_banh", "gap_banh", "canh_don_ban":
		return true
	}
	return false
}
func approvalPerson(ctx context.Context, tx pgx.Tx, r repository, name, role string, link int64) (int64, error) {
	if !validWorkerRole(role) || link < 0 {
		return 0, fail(apierr.CodeInvalidRequest)
	}
	if link > 0 {
		owner, err := r.personIsOwner(ctx, link)
		if err != nil {
			return 0, err
		}
		if owner {
			return 0, apierr.Error{Code: apierr.CodeAccountPersonIsOwner, Field: "person_id"}
		}
		return link, nil
	}
	return nguoi.TaoNguoi(ctx, tx, name, false)
}

func (s *Service) GrantGoogleWorkAccess(ctx context.Context, person int64, token string, customerID int64, in GoogleWorkAccess) (KetQua, error) {
	var out KetQua
	existing := in.ExistingAccountID != nil
	if customerID <= 0 || (existing && (*in.ExistingAccountID <= 0 || in.RoleCode != "" || in.PersonID != nil)) || (!existing && !validWorkerRole(in.RoleCode)) || (in.PersonID != nil && *in.PersonID <= 0) {
		return out, fail(apierr.CodeInvalidRequest)
	}
	err := authz.Run(ctx, s.pool, person, Duyet, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, _, err := active(ctx, r, token, person); err != nil {
			return err
		}
		customer, err := r.CustomerGoogle(ctx, customerID)
		if errors.Is(err, pgx.ErrNoRows) {
			return fail(apierr.CodeInvalidRequest)
		}
		if err != nil {
			return err
		}
		if !customer.Email.Valid {
			return fail(apierr.CodeGoogleEmailMismatch)
		}
		if customer.WorkAccountID.Valid {
			a, err := r.DocTaiKhoan(ctx, customer.WorkAccountID.Int64)
			if err != nil {
				return err
			}
			if a.Status != "hoat_dong" {
				return fail(apierr.CodeAccountNotActive)
			}
			same := existing && *in.ExistingAccountID == a.ID || !existing && a.RoleCode.String == in.RoleCode && (in.PersonID == nil || *in.PersonID == a.PersonID.Int64)
			if !same {
				return fail(apierr.CodeGoogleIdentityTaken)
			}
			out = KetQua{a.ID, a.Status, a.PersonID.Int64}
			return nil
		}
		var a account
		if existing {
			a, err = r.DocTaiKhoan(ctx, *in.ExistingAccountID)
			if errors.Is(err, pgx.ErrNoRows) {
				return fail(apierr.CodeAccountNotActive)
			}
			if err != nil {
				return err
			}
			if a.Status != "hoat_dong" {
				return fail(apierr.CodeAccountNotActive)
			}
			linked, e := r.GoogleForAccount(ctx, a.ID)
			if e == nil {
				if linked != customer.GoogleIdentityID {
					return fail(apierr.CodeGoogleIdentityTaken)
				}
			} else if !errors.Is(e, pgx.ErrNoRows) {
				return e
			}
		} else {
			id, e := r.ThemTaiKhoan(ctx, themTaiKhoanParams{Email: customer.Email, Phone: customer.Phone, RequestedDisplayName: customer.DisplayName})
			if e != nil {
				return e
			}
			var link int64
			if in.PersonID != nil {
				link = *in.PersonID
			}
			target, e := approvalPerson(ctx, tx, r, customer.DisplayName, in.RoleCode, link)
			if e != nil {
				return e
			}
			if e = vongdoi.CoVet(ctx, tx, Duyet.Code, func() error { return r.state(ctx, id, "hoat_dong", target, in.RoleCode, person) }); e != nil {
				return e
			}
			a, err = r.DocTaiKhoan(ctx, id)
			if err != nil {
				return err
			}
		}
		if err = vongdoi.CoVet(ctx, tx, Duyet.Code, func() error { return r.grantGoogle(ctx, a.ID, customer.GoogleIdentityID, person) }); err != nil {
			return err
		}
		out = KetQua{a.ID, a.Status, a.PersonID.Int64}
		return nil
	})
	return out, err
}
