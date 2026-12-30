-- name: BotMonKhoaDon :many
SELECT o.id, o.status FROM sales_order o
WHERE o.table_session_id = $1 AND o.id IN (SELECT l.sales_order_id FROM order_line l WHERE l.id = ANY($2::bigint[]))
ORDER BY o.id FOR UPDATE;
