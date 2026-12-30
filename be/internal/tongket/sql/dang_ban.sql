-- TQ3-10: món, combo khách đang gọi được và thành phần bếp làm ra từ các món ấy; cùng điều kiện đang bán với
-- gia/doc_mon_dang_ban.sql và gia/doc_combo_dang_ban.sql.
-- name: DocDangBan :many
WITH mon AS (
  SELECT m.id, m.name, (SELECT count(*) FROM menu_item_component c WHERE c.menu_item_id = m.id AND c.retired_at IS NULL) >= 2 AS is_portion
  FROM menu_item m WHERE m.discontinued_at IS NULL OR m.discontinued_at > now()
)
SELECT 'item'::text AS loai, id, name, is_portion::boolean AS is_portion FROM mon
UNION ALL
SELECT 'combo', c.id, c.name, false FROM menu_combo c
WHERE c.hidden_at IS NULL AND NOT EXISTS (
  SELECT 1 FROM menu_combo_item x JOIN menu_item m ON m.id = x.menu_item_id
  WHERE x.menu_combo_id = c.id AND x.retired_at IS NULL AND m.discontinued_at IS NOT NULL AND m.discontinued_at <= now())
UNION ALL
SELECT 'component', p.id, p.name, false FROM menu_component p
WHERE EXISTS (SELECT 1 FROM menu_item_component c JOIN mon ON mon.id = c.menu_item_id WHERE c.menu_component_id = p.id AND c.retired_at IS NULL)
ORDER BY 1, 2;
