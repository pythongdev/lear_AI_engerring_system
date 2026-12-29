-- name: KhoaGhiNhan :one
SELECT hidden_at, training_lesson_id FROM training_record WHERE id = $1 FOR UPDATE;
