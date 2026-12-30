-- name: Tao :one
INSERT INTO assigned_task (content, assignee_person_id, due_at, training_lesson_id) VALUES ($1, $2, $3, $4) RETURNING id;
