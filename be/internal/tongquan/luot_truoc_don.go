package tongquan

import (
	"context"

	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// LuotTruocDon trả số lượt đứng trước một đơn trong ngày bán hiện tại — cùng nghĩa orders_ahead của bàn QR
// (ADR-153 điểm 3), mốc là khoá hàng chung của chính đơn (DKL-02 · ADR-157 · ADR-188 điểm 3). nil khi đơn chưa duyệt, đã huỷ, đang giao
// hay xong, đã ra hết việc, hoặc thuộc ngày bán khác. Chỉ để tham khảo: máy không xếp thứ tự bưng (shop-facts §6.24).
func LuotTruocDon(ctx context.Context, tx pgx.Tx, salesOrderID int64) (*int64, error) {
	moc, err := ngayban.DongHo(ctx, tx)
	if err != nil {
		return nil, err
	}
	ngay, err := newRepository(tx).ngay(ctx, moc)
	if err != nil {
		return nil, err
	}
	return luotTruocDon(ctx, tx, ngay, salesOrderID)
}

func luotTruocDon(ctx context.Context, tx pgx.Tx, ngay string, salesOrderID int64) (*int64, error) {
	return newRepository(tx).luotTruocDon(ctx, salesOrderID, ngay)
}
