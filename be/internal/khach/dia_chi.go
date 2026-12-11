package khach

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/dinhdanh"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// Sổ địa chỉ giao (ADR-156 điểm 8, I-048). Database giữ trần 5 và nhiều nhất một mặc định; các cửa dưới đây giữ vế
// *ít nhất một mặc định khi sổ không trống*. Dòng tài khoản đã bị authz.CustomerSession khoá FOR UPDATE, nên hai máy
// của cùng khách ghi sổ lần lượt.

type Address struct {
	ID             int64     `json:"delivery_address_id"`
	Label          string    `json:"label"`
	RecipientName  *string   `json:"recipient_name"`
	RecipientPhone string    `json:"recipient_phone"`
	Address        string    `json:"address"`
	IsDefault      bool      `json:"is_default"`
	CreatedAt      time.Time `json:"created_at"`
}
type AddressList struct {
	Addresses []Address `json:"addresses"`
}
type AddressInput struct {
	Label          string  `json:"label"`
	RecipientName  *string `json:"recipient_name"`
	RecipientPhone string  `json:"recipient_phone"`
	Address        string  `json:"address"`
}

type cleanAddress struct {
	label, phone, address string
	name                  pgtype.Text
}

func notFound() error { return fail(apierr.CodeDeliveryAddressNotFound) }

func cleanName(name *string, field string) (pgtype.Text, error) {
	if name == nil {
		return pgtype.Text{}, nil
	}
	n := strings.TrimSpace(*name)
	if utf8.RuneCountInString(n) > 100 {
		return pgtype.Text{}, invalid(field)
	}
	return text(n), nil
}

func cleanPhone(raw, field string) (string, error) {
	kind, phone, err := dinhdanh.ChuanHoa(raw)
	if err != nil || kind != dinhdanh.DienThoai {
		return "", apierr.Error{Code: apierr.CodeIdentifierInvalid, Field: field}
	}
	return phone, nil
}

func cleanAddressText(raw, field string) (string, error) {
	a := strings.TrimSpace(raw)
	if a == "" || utf8.RuneCountInString(a) > 300 {
		return "", invalid(field)
	}
	return a, nil
}

func (in AddressInput) clean() (cleanAddress, error) {
	var out cleanAddress
	var err error
	out.label = strings.TrimSpace(in.Label)
	if out.label == "" || utf8.RuneCountInString(out.label) > 40 {
		return out, invalid("label")
	}
	if out.name, err = cleanName(in.RecipientName, "recipient_name"); err != nil {
		return out, err
	}
	if out.phone, err = cleanPhone(in.RecipientPhone, "recipient_phone"); err != nil {
		return out, err
	}
	out.address, err = cleanAddressText(in.Address, "address")
	return out, err
}

func (s *Service) listAddresses(ctx context.Context, token string) (AddressList, error) {
	var out AddressList
	err := authz.ReadAs(ctx, s.pool, authz.Caller{CustomerToken: token}, authz.NeedCustomer, func(tx pgx.Tx, g authz.Granted) error {
		var err error
		out, err = repo(tx).addresses(ctx, g.CustomerAccountID)
		return err
	})
	return out, err
}

func (s *Service) addAddress(ctx context.Context, token string, in AddressInput) (Address, error) {
	c, err := in.clean()
	if err != nil {
		return Address{}, err
	}
	var out Address
	err = s.run(ctx, token, ThemDiaChi, func(r repository, g authz.Granted) error {
		var err error
		out, err = r.addAddress(ctx, g.CustomerAccountID, c, ThemDiaChi.Code)
		return err
	})
	return out, err
}

func (s *Service) editAddress(ctx context.Context, token string, addressID int64, in AddressInput) (Address, error) {
	c, err := in.clean()
	if err != nil {
		return Address{}, err
	}
	var out Address
	err = s.run(ctx, token, SuaDiaChi, func(r repository, g authz.Granted) error {
		var err error
		out, err = r.editAddress(ctx, g.CustomerAccountID, addressID, c, SuaDiaChi.Code)
		return err
	})
	return out, err
}

func (s *Service) removeAddress(ctx context.Context, token string, addressID int64) (AddressList, error) {
	var out AddressList
	err := s.run(ctx, token, BoDiaChi, func(r repository, g authz.Granted) error {
		if err := r.removeAddress(ctx, g.CustomerAccountID, addressID, BoDiaChi.Code); err != nil {
			return err
		}
		var err error
		out, err = r.addresses(ctx, g.CustomerAccountID)
		return err
	})
	return out, err
}

func (s *Service) defaultAddress(ctx context.Context, token string, addressID int64) (AddressList, error) {
	var out AddressList
	err := s.run(ctx, token, DatMacDinh, func(r repository, g authz.Granted) error {
		if err := r.setDefault(ctx, g.CustomerAccountID, addressID); err != nil {
			return err
		}
		var err error
		out, err = r.addresses(ctx, g.CustomerAccountID)
		return err
	})
	return out, err
}

// delivery là lớp đệm của PUT …/delivery-profile (ADR-156 điểm 10) cho tới lát dọn: ba chuỗi rỗng ⇒ bỏ địa chỉ mặc
// định; đủ số và địa chỉ ⇒ sửa địa chỉ mặc định, chưa có thì thêm nhãn *Nhà*. Không còn ghi cột delivery_*.
func (s *Service) delivery(ctx context.Context, token string, in Delivery) error {
	in.Name, in.Phone, in.Address = strings.TrimSpace(in.Name), strings.TrimSpace(in.Phone), strings.TrimSpace(in.Address)
	remove := in.Name == "" && in.Phone == "" && in.Address == ""
	var c cleanAddress
	if !remove {
		var err error
		if c.name, err = cleanName(&in.Name, "delivery_name"); err != nil {
			return err
		}
		if in.Phone == "" {
			return invalid("delivery_phone")
		}
		if c.phone, err = cleanPhone(in.Phone, "delivery_phone"); err != nil {
			return err
		}
		if c.address, err = cleanAddressText(in.Address, "delivery_address"); err != nil {
			return err
		}
	}
	return s.run(ctx, token, LuuGiao, func(r repository, g authz.Granted) error {
		id := g.CustomerAccountID
		d, err := r.MacDinh(ctx, id)
		found := err == nil
		if err != nil && !errors.Is(err, pgx.ErrNoRows) {
			return err
		}
		switch {
		case remove && found:
			return r.removeAddress(ctx, id, d.ID, LuuGiao.Code)
		case remove:
			return nil
		case found:
			c.label = d.Label
			_, err = r.editAddress(ctx, id, d.ID, c, LuuGiao.Code)
		default:
			c.label = "Nhà"
			_, err = r.addAddress(ctx, id, c, LuuGiao.Code)
		}
		return err
	})
}
