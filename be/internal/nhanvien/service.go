// Package nhanvien giữ hồ sơ, đánh giá và ghi chú nhân viên dành cho chủ quán (NV-06, NV-07).
package nhanvien

import "github.com/jackc/pgx/v5/pgxpool"

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }
