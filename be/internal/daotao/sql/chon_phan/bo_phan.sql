-- name: BoPhan :exec
UPDATE training_section_choice SET hidden_at = now(), hidden_by_person_id = actor_person_id()
WHERE worker_person_id = $1 AND section_code = $2 AND hidden_at IS NULL;
