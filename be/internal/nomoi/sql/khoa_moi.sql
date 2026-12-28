-- name: KhoaMoi :one
SELECT name, (hidden_at IS NOT NULL)::boolean AS hidden FROM supplier WHERE id = $1 FOR NO KEY UPDATE;
