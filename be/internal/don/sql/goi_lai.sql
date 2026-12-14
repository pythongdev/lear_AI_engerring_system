-- Mốc gọi dùng cùng giờ database của giao dịch kiểm quyền.
-- name: DongHoGoiLai :one
SELECT now()::timestamptz;
