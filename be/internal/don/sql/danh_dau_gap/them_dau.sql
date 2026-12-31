-- Mốc rỗng là bấm lúc này; đơn chuyển vào bàn mang mốc của dấu cũ (ADR-192 điểm 6).
-- name: DanhDauGapThemDau :one
INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at)
VALUES ($1, $2, COALESCE($3::timestamptz, clock_timestamp()))
RETURNING marked_at;
