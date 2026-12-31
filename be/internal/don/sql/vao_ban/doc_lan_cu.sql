-- name: VaoBanDocLanCu :one
SELECT from_sales_order_id FROM sales_order_seating WHERE to_sales_order_id = $1;
