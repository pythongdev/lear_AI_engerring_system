-- Lần bớt đã ghi với cùng dấu, để trả lại đúng lần cũ hoặc báo dấu trùng.
-- name: BotMonDocLanCu :many
SELECT c.order_line_id, c.quantity, c.served_quantity, c.reason, o.table_session_id
FROM order_line_cut c JOIN order_line l ON l.id = c.order_line_id JOIN sales_order o ON o.id = l.sales_order_id
WHERE c.submission_code = $1 ORDER BY c.order_line_id;
