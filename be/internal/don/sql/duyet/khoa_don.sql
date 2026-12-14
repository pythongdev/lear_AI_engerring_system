-- name: DuyetKhoaDon :one
SELECT status, channel_code, customer_needed_at FROM sales_order WHERE id = $1 FOR UPDATE;
