-- Dòng gốc và số suất còn lại, đọc sau khi đã khoá phiên và đơn. chia_deu sai khi dòng nhiều combo có một món mang hơn một kiểu
-- chọn: đơn chỉ giữ tổng theo kiểu chọn, 2 A + 2 B có thể là AA và BB, nên không biết combo nào bị bỏ (U-179).
-- name: BotMonDocDong :many
SELECT l.id, l.sales_order_id, l.quantity AS da_goi, coalesce(r.quantity, 0)::integer AS con_lai,
 (l.quantity = 1 OR NOT EXISTS (SELECT 1 FROM order_line k WHERE k.parent_order_line_id = l.id GROUP BY k.menu_item_id HAVING count(*) > 1))::boolean AS chia_deu
FROM order_line l JOIN sales_order o ON o.id = l.sales_order_id LEFT JOIN order_line_remaining r ON r.id = l.id
WHERE o.table_session_id = $1 AND l.id = ANY($2::bigint[]) AND l.parent_order_line_id IS NULL
ORDER BY l.id;
