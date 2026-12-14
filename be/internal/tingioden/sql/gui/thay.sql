-- name: Thay :exec
UPDATE arrival_notice SET replaced_at = now()
WHERE worker_person_id = $1 AND work_date = $2 AND replaced_at IS NULL;
