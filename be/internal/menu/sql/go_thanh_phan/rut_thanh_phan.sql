-- Mốc theo đồng hồ thật, sát lúc ghi vết, để đọc theo mốc rút và đọc theo vết ra cùng một món (SMN-17).
-- name: RutThanhPhan :exec
UPDATE menu_item_component SET retired_at = clock_timestamp() WHERE menu_item_id = $1 AND menu_component_id = $2 AND retired_at IS NULL;
