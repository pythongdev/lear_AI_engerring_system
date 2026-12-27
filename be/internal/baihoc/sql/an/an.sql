-- name: An :execrows
UPDATE improvement_trial SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = $1 AND hidden_at IS NULL;
