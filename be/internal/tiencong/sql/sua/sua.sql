-- name: Sua :exec
UPDATE wage_entry SET amount_vnd = $2 WHERE id = $1 AND voided_at IS NULL;
