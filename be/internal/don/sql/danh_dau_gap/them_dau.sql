-- name: DanhDauGapThemDau :one
INSERT INTO sales_order_urgency (sales_order_id, reason_code)
VALUES ($1, $2)
RETURNING marked_at;
