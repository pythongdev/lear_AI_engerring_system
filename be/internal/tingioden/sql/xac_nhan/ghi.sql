-- name: XacNhan :exec
UPDATE arrival_notice SET confirmed_at = now(), confirmed_by_person_id = actor_person_id() WHERE id = $1;
