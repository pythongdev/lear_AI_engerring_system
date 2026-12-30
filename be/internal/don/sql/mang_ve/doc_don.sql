-- name: MangVeDocDon :one
SELECT o.id, coalesce(o.table_session_id, 0)::bigint AS phien
FROM order_line l JOIN sales_order o ON o.id = l.sales_order_id WHERE l.id = $1 AND l.parent_order_line_id IS NULL;
