package don

import (
	"context"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"github.com/jackc/pgx/v5"
)

// TrangThaiNhan: ADR-153 điểm 2 — huy hiệu *Đang mở* của trang QR. Reason nil khi đang nhận.
type TrangThaiNhan struct {
	AcceptingOrders  bool      `json:"accepting_orders"`
	Reason           *string   `json:"reason"`
	ReadAt           time.Time `json:"read_at"`
	DeliveryDeferred bool      `json:"delivery_deferred"`
}

// TrangThaiNhanDon gọi CHÍNH xetNhanDon của cửa tạo lượt gọi (kênh qr_table) — một phép xét cho đường gửi và đường đọc.
// Đường đọc công khai: không kiểm quyền, không khai người, không ghi.
func (s *Service) TrangThaiNhanDon(ctx context.Context) (out TrangThaiNhan, err error) {
	err = postgres.InTx(ctx, s.pool, func(tx pgx.Tx) error {
		moc, e := DongHo(ctx, tx)
		if e != nil {
			return e
		}
		hoanGiao, e := ngayban.HoanGiao(ctx, tx, moc)
		if e != nil {
			return e
		}
		out = TrangThaiNhan{AcceptingOrders: true, ReadAt: moc, DeliveryDeferred: hoanGiao}
		e = s.xetNhanDon(ctx, tx, "qr_table")
		if e == nil {
			return nil
		}
		var code string
		var api apierr.Error
		var mu blindDetected
		switch {
		case errors.As(e, &mu):
			code = string(apierr.CodeShopNotSeeingOrders)
		case errors.As(e, &api) && (api.Code == apierr.CodeOrderIntakePaused ||
			api.Code == apierr.CodeOutsideSellingHours || api.Code == apierr.CodeShopNotSeeingOrders):
			code = string(api.Code)
		default:
			return e
		}
		out.AcceptingOrders, out.Reason = false, &code
		return nil
	})
	return
}
