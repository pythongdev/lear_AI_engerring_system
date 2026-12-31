-- name: VaoBanKhoaDon :one
SELECT status, channel_code, submission_code FROM sales_order WHERE id = $1 FOR UPDATE;
