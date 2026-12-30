-- Mốc hiệu lực như GanThanhPhan: nhóm mới nối liền nhóm vừa gỡ, đơn trúng lúc ấy không phải chọn cả hai.
-- name: GanNhomLuaChon :exec
INSERT INTO menu_item_option_group (menu_item_id, option_group_id, created_at) VALUES ($1, $2, (SELECT CASE WHEN m.created_at = now() THEN now() ELSE COALESCE(
  (SELECT max(r.revised_at) FROM record_revision r JOIN menu_item_option_group c ON c.id = r.target_row
   WHERE r.target_table_code = 'menu_item_option_group' AND c.menu_item_id = m.id AND r.revised_at >= now()), clock_timestamp()) END
 FROM menu_item m WHERE m.id = $1));
