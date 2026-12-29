-- name: KhoaBai :one
SELECT hidden_at, version FROM training_lesson WHERE id = $1 FOR UPDATE;
