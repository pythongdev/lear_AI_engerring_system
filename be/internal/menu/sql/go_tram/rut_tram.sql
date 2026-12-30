-- Việc bếp đã sinh ở trạm ấy giữ nguyên; đơn duyệt sau mốc này không sinh việc ở đó nữa (SMN-17).
-- name: RutTram :exec
UPDATE menu_component_station SET retired_at = clock_timestamp() WHERE menu_component_id = $1 AND station_code = $2 AND retired_at IS NULL;
