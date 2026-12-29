-- name: BoTram :exec
UPDATE station_skill SET hidden_at = now(), hidden_by_person_id = actor_person_id()
WHERE worker_person_id = $1 AND station_code = $2 AND hidden_at IS NULL;
