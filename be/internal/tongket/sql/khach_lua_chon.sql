-- TKY-08: khách chọn gì ở từng nhóm lựa chọn, đếm theo số phần của dòng món trong những đơn có hoá đơn của khoảng; tên là tên đang dùng.
-- name: DocKhachLuaChon :many
WITH don AS (
  SELECT o.id FROM bill b JOIN sales_order o ON o.id = b.sales_order_id WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date AND o.status <> 'cancelled'
  UNION ALL
  SELECT o.id FROM bill b JOIN sales_order o ON o.table_session_id = b.table_session_id WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date AND o.status <> 'cancelled'
)
SELECT g.id AS nhom_id, g.name AS nhom, m.name AS ten, sum(l.quantity)::bigint AS so
FROM don JOIN order_line_remaining l ON l.sales_order_id = don.id JOIN order_line_option x ON x.order_line_id = l.id
JOIN menu_option m ON m.id = x.menu_option_id JOIN option_group g ON g.id = m.option_group_id
GROUP BY g.id, g.name, m.id, m.name ORDER BY g.id, so DESC, m.id;
