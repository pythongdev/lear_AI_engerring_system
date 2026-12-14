-- name: DanhDauGapKhoaDon :one
SELECT status FROM sales_order WHERE id = $1 FOR UPDATE;
