-- name: DanhDau :execrows
UPDATE quick_note SET done_at = CASE WHEN $2::boolean THEN now() END,
  done_by_person_id = CASE WHEN $2::boolean THEN actor_person_id() END
WHERE id = $1 AND hidden_at IS NULL;
