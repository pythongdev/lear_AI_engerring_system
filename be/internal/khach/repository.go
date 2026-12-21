package khach

import (
	"banhcuon/be/internal/khach/internal/sqlcgen"
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type repository struct{ *sqlcgen.Queries }

func repo(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func text(s string) pgtype.Text { return pgtype.Text{String: s, Valid: s != ""} }
func pointer(s pgtype.Text) *string {
	if !s.Valid {
		return nil
	}
	return &s.String
}
func (r repository) create(ctx context.Context, in Registration) (int64, error) {
	return r.ThemTaiKhoan(ctx, sqlcgen.ThemTaiKhoanParams{Phone: text(in.Phone), PendingEmail: text(in.Email), DisplayName: in.DisplayName})
}
func (r repository) password(ctx context.Context, id int64, h string) error {
	return r.GhiMatKhau(ctx, sqlcgen.GhiMatKhauParams{CustomerAccountID: id, PasswordHash: h})
}
func (r repository) session(ctx context.Context, id int64, h []byte) error {
	return r.MoPhien(ctx, sqlcgen.MoPhienParams{CustomerAccountID: id, TokenHash: h})
}
func (r repository) end(ctx context.Context, id, only, except int64, reason string) error {
	return r.coVet(ctx, reason, func() error {
		return r.KetThucPhien(ctx, sqlcgen.KetThucPhienParams{CustomerAccountID: id, Column2: only, Column3: except, EndReason: text(reason)})
	})
}
func (r repository) resetCode(ctx context.Context, id int64, h []byte) error {
	return r.TaoMa(ctx, sqlcgen.TaoMaParams{CustomerAccountID: id, TokenHash: h})
}

// profile đọc bộ giao từ địa chỉ mặc định chưa bỏ (ADR-156 điểm 10), không từ cột delivery_* cũ.
// has_password: tài khoản có dòng customer_password (ADR-156 Sửa đổi 2026-12-21) — FE chọn ô mật khẩu hay nút Google.
func (r repository) profile(ctx context.Context, id int64) (Profile, error) {
	a, e := r.Doc(ctx, id)
	if e != nil {
		return Profile{}, e
	}
	p := Profile{AccountID: a.ID, DisplayName: a.DisplayName, Phone: pointer(a.Phone), Email: pointer(a.Email), PendingEmail: pointer(a.PendingEmail)}
	switch _, e = r.MatKhau(ctx, id); {
	case e == nil:
		p.HasPassword = true
	case !errors.Is(e, pgx.ErrNoRows):
		return Profile{}, e
	}
	d, e := r.MacDinh(ctx, id)
	if errors.Is(e, pgx.ErrNoRows) {
		return p, nil
	}
	if e != nil {
		return Profile{}, e
	}
	p.DeliveryName, p.DeliveryPhone, p.DeliveryAddress = pointer(d.RecipientName), &d.RecipientPhone, &d.Address
	return p, nil
}
func (r repository) orders(ctx context.Context, id, before int64, limit int32) ([]sqlcgen.DonRow, error) {
	return r.Don(ctx, sqlcgen.DonParams{CustomerAccountID: pgtype.Int8{Int64: id, Valid: true}, Column2: before, Column3: limit})
}

// coVet khai và gỡ lý do sát câu sửa như cửa người làm. Khách không có person:
// luôn khai lý do, không gán shop.actor_person_id và không dùng CoVet của vongdoi
// (hàm ấy cố ý bỏ lý do khi không có actor cho các cửa QR).
func (r repository) coVet(ctx context.Context, reason string, fn func() error) error {
	if err := r.KhaiLyDo(ctx, reason); err != nil {
		return err
	}
	if err := fn(); err != nil {
		return err
	}
	return r.KhaiLyDo(ctx, "")
}
func (r repository) useReset(ctx context.Context, id int64) error {
	return r.coVet(ctx, DatLai.Code, func() error { return r.DungMa(ctx, id) })
}

func (r repository) linkGoogle(ctx context.Context, id int64, sub string) error {
	return r.LinkGoogle(ctx, sqlcgen.LinkGoogleParams{CustomerAccountID: id, GoogleSubCode: sub})
}

func (r repository) createGoogle(ctx context.Context, in Registration) (int64, error) {
	return r.ThemTaiKhoan(ctx, sqlcgen.ThemTaiKhoanParams{Email: text(in.Email), DisplayName: in.DisplayName})
}
func (r repository) verificationCode(ctx context.Context, id int64, email string, hash []byte) error {
	return r.TaoXacNhan(ctx, sqlcgen.TaoXacNhanParams{CustomerAccountID: id, Email: email, TokenHash: hash})
}
func (r repository) verifyEmail(ctx context.Context, id, codeID int64) error {
	return r.coVet(ctx, XacNhan.Code, func() error {
		if err := r.DungXacNhan(ctx, codeID); err != nil {
			return err
		}
		return r.XacNhanEmail(ctx, id)
	})
}

// TKK-02: lớp ghi và đọc của tài khoản, sổ địa chỉ và dấu đã biết (QC-13: chỉ file này chạm sqlcgen).
func (r repository) rename(ctx context.Context, id int64, name string) error {
	return r.DoiTen(ctx, sqlcgen.DoiTenParams{ID: id, DisplayName: name})
}
func (r repository) writePhone(ctx context.Context, id int64, phone string) error {
	return r.GhiSo(ctx, sqlcgen.GhiSoParams{ID: id, Phone: text(phone)})
}

// writePendingEmail ghi Gmail chờ; chuỗi rỗng bỏ Gmail chờ.
func (r repository) writePendingEmail(ctx context.Context, id int64, email string) error {
	if email == "" {
		return r.GhiGmailCho(ctx, sqlcgen.GhiGmailChoParams{ID: id})
	}
	return r.GhiGmailCho(ctx, sqlcgen.GhiGmailChoParams{ID: id, PendingEmail: text(email)})
}
func (r repository) acknowledge(ctx context.Context, person int64, ids []int64) error {
	return r.GhiDaBiet(ctx, sqlcgen.GhiDaBietParams{Column1: person, Column2: ids})
}

func addressOf(r sqlcgen.DiaChiRow) Address {
	return Address{r.ID, r.Label, pointer(r.RecipientName), r.RecipientPhone, r.Address, r.IsDefault, r.CreatedAt.Time}
}

func (r repository) addresses(ctx context.Context, id int64) (AddressList, error) {
	rows, err := r.DiaChi(ctx, id)
	out := AddressList{Addresses: []Address{}}
	for _, row := range rows {
		out.Addresses = append(out.Addresses, addressOf(row))
	}
	return out, err
}

func (r repository) addAddress(ctx context.Context, id int64, in cleanAddress, reason string) (Address, error) {
	var out Address
	err := r.coVet(ctx, reason, func() error {
		row, err := r.ThemDiaChi(ctx, sqlcgen.ThemDiaChiParams{CustomerAccountID: id, Label: in.label, RecipientName: in.name, RecipientPhone: in.phone, Address: in.address})
		out = addressOf(sqlcgen.DiaChiRow(row))
		return err
	})
	return out, err
}

func (r repository) editAddress(ctx context.Context, id, addressID int64, in cleanAddress, reason string) (Address, error) {
	var out Address
	err := r.coVet(ctx, reason, func() error {
		row, err := r.SuaDiaChi(ctx, sqlcgen.SuaDiaChiParams{ID: addressID, CustomerAccountID: id, Label: in.label, RecipientName: in.name, RecipientPhone: in.phone, Address: in.address})
		if errors.Is(err, pgx.ErrNoRows) {
			return notFound()
		}
		out = addressOf(sqlcgen.DiaChiRow(row))
		return err
	})
	return out, err
}

func (r repository) openAddress(ctx context.Context, id, addressID int64) (sqlcgen.MotDiaChiRow, error) {
	row, err := r.MotDiaChi(ctx, sqlcgen.MotDiaChiParams{ID: addressID, CustomerAccountID: id})
	if errors.Is(err, pgx.ErrNoRows) {
		return row, notFound()
	}
	return row, err
}

// removeAddress hạ cờ trước khi ghi mốc bỏ (CHECK customer_delivery_address_removed_not_default_check), rồi trao
// mặc định cho địa chỉ thêm sớm nhất còn lại (lời chủ repo 2026-12-10).
func (r repository) removeAddress(ctx context.Context, id, addressID int64, reason string) error {
	d, err := r.openAddress(ctx, id, addressID)
	if err != nil {
		return err
	}
	return r.coVet(ctx, reason, func() error {
		if d.IsDefault {
			if err := r.HaMacDinh(ctx, id); err != nil {
				return err
			}
		}
		if err := r.BoDiaChi(ctx, sqlcgen.BoDiaChiParams{ID: addressID, CustomerAccountID: id}); err != nil {
			return err
		}
		if !d.IsDefault {
			return nil
		}
		next, err := r.SomNhat(ctx, id)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return err
		}
		return r.DatMacDinh(ctx, sqlcgen.DatMacDinhParams{ID: next, CustomerAccountID: id})
	})
}

func (r repository) setDefault(ctx context.Context, id, addressID int64) error {
	if _, err := r.openAddress(ctx, id, addressID); err != nil {
		return err
	}
	return r.coVet(ctx, DatMacDinh.Code, func() error {
		if err := r.HaMacDinh(ctx, id); err != nil {
			return err
		}
		return r.DatMacDinh(ctx, sqlcgen.DatMacDinhParams{ID: addressID, CustomerAccountID: id})
	})
}
