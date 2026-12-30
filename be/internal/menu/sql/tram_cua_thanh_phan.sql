-- name: TramCuaThanhPhan :many
SELECT station_code FROM menu_component_station WHERE menu_component_id = $1 AND retired_at IS NULL ORDER BY id;
