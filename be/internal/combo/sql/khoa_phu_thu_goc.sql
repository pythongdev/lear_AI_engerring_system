-- Như khoa_gia_goc.sql, cho phụ thu món lẻ của lựa chọn combo đang có mức (SMN-15).
-- name: KhoaPhuThuGoc :exec
SELECT o.id FROM menu_combo_item x JOIN menu_combo_item_option_surcharge s ON s.menu_combo_item_id = x.id JOIN menu_option o ON o.id = s.menu_option_id
WHERE x.menu_combo_id = $1 AND x.retired_at IS NULL ORDER BY o.id FOR SHARE OF o;
