-- TKY-05: tên, ngày thêm và ngày ngừng của từng món, từng suất. Suất ngừng khi ẩn, hoặc khi một món còn nằm trong nó ngừng bán (cùng nghĩa với
-- dang_ban.sql). Ngày thêm là ngày sớm hơn giữa lúc tạo và đơn đầu tiên: menu nhập máy sau khi đã bán thì món không phải món mới. Ngày theo múi giờ quán của phiên.
-- name: DocMonMoc :many
WITH dau AS (
  SELECT l.menu_item_id, l.menu_combo_id, min(o.created_at) AS luc
  FROM order_line l JOIN sales_order o ON o.id = l.sales_order_id WHERE o.status <> 'cancelled' GROUP BY l.menu_item_id, l.menu_combo_id
)
SELECT 'item'::text AS loai, m.id, m.name, LEAST(m.created_at, d.luc)::date::text AS ngay_them, COALESCE(m.discontinued_at::date::text, '')::text AS ngay_ngung
FROM menu_item m LEFT JOIN dau d ON d.menu_item_id = m.id
UNION ALL
SELECT 'combo', c.id, c.name, LEAST(c.created_at, d.luc)::date::text,
  COALESCE(LEAST(c.hidden_at, (SELECT min(m.discontinued_at) FROM menu_combo_item x JOIN menu_item m ON m.id = x.menu_item_id
    WHERE x.menu_combo_id = c.id AND x.retired_at IS NULL))::date::text, '')
FROM menu_combo c LEFT JOIN dau d ON d.menu_combo_id = c.id
ORDER BY 1, 2;
