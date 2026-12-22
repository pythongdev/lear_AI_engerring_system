-- name: AnGhiChu :execrows
UPDATE table_session_note SET hidden_at = now(), hidden_by_person_id = actor_person_id(), hidden_reason = $2
WHERE id = $1 AND hidden_at IS NULL;
