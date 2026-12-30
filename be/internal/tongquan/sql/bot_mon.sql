-- VDB-12 (ADR-191 điểm 10): các lần bớt món. $1 rỗng là của mọi phiên chưa đóng, cho thẻ bàn; có ngày là mọi lần bớt trong ngày ấy, cho Sổ một ngày.
-- Ngày theo múi giờ quán của kết nối, như mọi đường đọc theo ngày.
-- name: BotMon :many
SELECT c.id, o.table_session_id::bigint AS table_session_id, o.id AS sales_order_id, l.item_name, c.quantity, c.served_quantity, c.reason,
 c.created_at, p.display_name AS person_name,
 (SELECT array_agg(t.label ORDER BY t.id) FROM table_session_member m JOIN dining_table t ON t.id = m.dining_table_id
  WHERE m.table_session_id = o.table_session_id)::text[] AS table_labels
FROM order_line_cut c JOIN order_line l ON l.id = c.order_line_id JOIN sales_order o ON o.id = l.sales_order_id
JOIN table_session s ON s.id = o.table_session_id JOIN person p ON p.id = c.person_id
WHERE CASE WHEN $1::text = '' THEN s.status <> 'closed'
  ELSE c.created_at >= nullif($1::text, '')::date AND c.created_at < nullif($1::text, '')::date + 1 END
ORDER BY c.created_at, c.id;
