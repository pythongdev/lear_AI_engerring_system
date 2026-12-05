-- name: AnDanhGia :exec
UPDATE staff_review SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = $1;
