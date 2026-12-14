-- name: NeededAtCapNhat :exec
UPDATE sales_order SET customer_needed_at = $2 WHERE id = $1;
