-- name: Sua :exec
UPDATE recurring_task SET name = $2, interval_days = $3 WHERE id = $1;
