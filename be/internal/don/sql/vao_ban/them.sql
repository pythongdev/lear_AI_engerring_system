-- name: VaoBanThem :exec
INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES ($1, $2);
