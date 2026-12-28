-- name: Them :one
INSERT INTO recurring_task (name, interval_days) VALUES ($1, $2) RETURNING id;
