package tongket

import (
	"context"

	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// docChuQuan mở mọi lần đọc của gói này. Cùng một câu khi thì hỏi một ngày, khi thì cả năm: sau năm lần gọi trên một kết nối, Postgres đổi sang kế hoạch
// chung không biết khoảng ngày, và câu đọc cả năm từ nửa giây thành hơn hai phút (đo 2026-12-28). Nên giao dịch đọc luôn lập kế hoạch theo tham số thật.
func docChuQuan(ctx context.Context, pool *pgxpool.Pool, nguoi int64, fn func(pgx.Tx) error) error {
	return authz.Read(ctx, pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		if err := newRepository(tx).lapKeHoachRieng(ctx); err != nil {
			return err
		}
		return fn(tx)
	})
}
