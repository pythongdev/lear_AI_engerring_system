-- Mức phụ thu của nhóm trong combo giữ nguyên dòng, chỉ thôi được tính; gắn lại nhóm là tính lại (SMN-17).
-- name: RutNhom :exec
UPDATE menu_item_option_group SET retired_at = clock_timestamp() WHERE menu_item_id = $1 AND option_group_id = $2 AND retired_at IS NULL;
