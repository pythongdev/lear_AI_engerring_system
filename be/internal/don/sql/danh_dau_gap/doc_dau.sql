-- name: DanhDauGapDocDau :one
SELECT id, marked_at, reason_code FROM sales_order_urgency
WHERE sales_order_id = $1 AND cleared_at IS NULL;
