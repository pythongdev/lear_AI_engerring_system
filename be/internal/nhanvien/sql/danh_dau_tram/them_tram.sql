-- name: ThemTram :exec
INSERT INTO station_skill (worker_person_id, station_code) VALUES ($1, $2)
ON CONFLICT (worker_person_id, station_code) WHERE hidden_at IS NULL DO NOTHING;
