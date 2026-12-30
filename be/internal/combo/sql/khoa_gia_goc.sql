-- Đợi mọi lần đổi giá gốc, số phần hay phụ thu đang ghi dở rồi mới xét danh sách lý do (SMN-15).
-- name: KhoaGiaGoc :exec
SELECT l.id FROM menu_combo_item x JOIN menu_item_component l ON l.menu_item_id = x.menu_item_id JOIN menu_component c ON c.id = l.menu_component_id
WHERE x.menu_combo_id = $1 AND x.retired_at IS NULL ORDER BY l.id FOR SHARE OF l, c;
