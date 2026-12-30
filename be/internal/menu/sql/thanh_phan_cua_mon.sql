-- Thành phần món đang dùng, đọc sau khi đã khoá món (SMN-17).
-- name: ThanhPhanCuaMon :many
SELECT x.menu_component_id, x.quantity, c.takes_filling FROM menu_item_component x JOIN menu_component c ON c.id = x.menu_component_id
WHERE x.menu_item_id = $1 AND x.retired_at IS NULL ORDER BY x.id FOR UPDATE OF x;
