-- name: BoGapCapNhat :execrows
UPDATE sales_order_urgency
SET cleared_at = clock_timestamp(), cleared_by_person_id = actor_person_id()
WHERE id = $1 AND cleared_at IS NULL;
