-- TKY-05: hai dấu hiệu khách thấy ngon (ADR-186 điểm 8: chỉ con số, không mang khách). accounts là số tài khoản đang lưu món lúc đọc, kể cả món
-- nằm trong bộ đã lưu; món con của suất không tính là lưu món. sessions là phiên bàn có hoá đơn trong khoảng và có gọi món, reordered là phiên gọi
-- lại đúng món ấy ở một đơn khác. Tập đơn cùng phép với món bán chạy của DocTongKet: bỏ đơn huỷ, kể cả món nằm trong suất.
-- name: DocMonDauHieu :many
WITH luu AS (
  SELECT l.menu_item_id, l.menu_combo_id, count(DISTINCT l.customer_account_id) AS so
  FROM customer_favourite_line l JOIN customer_account a ON a.id = l.customer_account_id AND a.deleted_at IS NULL
  LEFT JOIN customer_favourite_set s ON s.id = l.favourite_set_id
  WHERE l.removed_at IS NULL AND l.parent_line_id IS NULL AND (l.favourite_set_id IS NULL OR s.removed_at IS NULL)
  GROUP BY l.menu_item_id, l.menu_combo_id
), goi AS (
  SELECT o.table_session_id, l.menu_item_id, l.menu_combo_id, count(DISTINCT o.id) AS don
  FROM bill b JOIN sales_order o ON o.table_session_id = b.table_session_id AND o.status <> 'cancelled'
  JOIN order_line_remaining l ON l.sales_order_id = o.id
  WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
  GROUP BY o.table_session_id, l.menu_item_id, l.menu_combo_id
), ban AS (
  SELECT menu_item_id, menu_combo_id, count(*) AS phien, count(*) FILTER (WHERE don > 1) AS goi_lai FROM goi GROUP BY menu_item_id, menu_combo_id
)
SELECT (CASE WHEN COALESCE(luu.menu_item_id, ban.menu_item_id) IS NULL THEN 'combo' ELSE 'item' END)::text AS loai,
  COALESCE(luu.menu_item_id, ban.menu_item_id, luu.menu_combo_id, ban.menu_combo_id)::bigint AS id,
  COALESCE(luu.so, 0)::bigint AS accounts, COALESCE(ban.phien, 0)::bigint AS sessions, COALESCE(ban.goi_lai, 0)::bigint AS reordered
FROM luu FULL JOIN ban ON COALESCE(luu.menu_item_id, 0) = COALESCE(ban.menu_item_id, 0) AND COALESCE(luu.menu_combo_id, 0) = COALESCE(ban.menu_combo_id, 0)
WHERE COALESCE(luu.so, 0) > 0 OR COALESCE(ban.goi_lai, 0) > 0
ORDER BY accounts DESC, reordered DESC, loai, id;
