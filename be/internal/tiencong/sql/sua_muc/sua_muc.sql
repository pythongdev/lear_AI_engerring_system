-- name: SuaMuc :exec
UPDATE hourly_rate SET amount_vnd = $2 WHERE id = $1 AND voided_at IS NULL;
