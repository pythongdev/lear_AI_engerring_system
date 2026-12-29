-- name: DauXem :many
SELECT person_id, training_lesson_id, created_at FROM training_lesson_view WHERE $1::bigint = 0 OR person_id = $1;
