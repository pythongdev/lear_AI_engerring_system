-- name: Khoa :one
SELECT m.id FROM arrival_notice m
WHERE m.id = $1 AND m.worker_person_id = actor_person_id()
FOR UPDATE OF m;
