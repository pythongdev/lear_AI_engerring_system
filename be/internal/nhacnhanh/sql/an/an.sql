-- name: An :execrows
UPDATE quick_reminder SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = $1 AND hidden_at IS NULL;
