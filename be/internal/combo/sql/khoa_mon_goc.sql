-- Đợi mọi lần gắn thành phần đang ghi dở: cửa ấy khoá món trước, còn dòng nó sắp thêm thì chưa có gì để khoá (SMN-15).
-- name: KhoaMonGoc :exec
SELECT i.id FROM menu_combo_item x JOIN menu_item i ON i.id = x.menu_item_id
WHERE x.menu_combo_id = $1 AND x.retired_at IS NULL ORDER BY i.id FOR SHARE OF i;
