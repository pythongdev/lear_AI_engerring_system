-- name: KhoaBai :one
SELECT hidden_at FROM training_lesson WHERE id = $1 FOR SHARE;
