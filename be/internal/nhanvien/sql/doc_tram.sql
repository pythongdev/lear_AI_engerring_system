-- Mỗi người làm một dòng, kể cả chưa tick trạm nào; $1 bằng 0 là mọi người.
-- name: DocTram :many
SELECT p.id, p.display_name,
  coalesce(array_agg(t.station_code ORDER BY t.station_code) FILTER (WHERE t.id IS NOT NULL), '{}')::text[] AS station_codes
FROM person p LEFT JOIN station_skill t ON t.worker_person_id = p.id AND t.hidden_at IS NULL
WHERE p.is_owner = false AND ($1::bigint = 0 OR p.id = $1)
GROUP BY p.id, p.display_name
ORDER BY p.display_name, p.id;
