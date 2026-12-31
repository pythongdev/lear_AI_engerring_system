-- name: VaoBanCoDon :one
SELECT EXISTS (SELECT 1 FROM sales_order WHERE id = $1)::boolean;
