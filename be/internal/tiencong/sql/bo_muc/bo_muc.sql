-- name: BoMuc :execrows
UPDATE hourly_rate
SET voided_at = now(), voided_by_person_id = actor_person_id()
WHERE id = $1 AND voided_at IS NULL;
