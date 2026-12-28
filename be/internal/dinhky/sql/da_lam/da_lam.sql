-- Đánh dấu lần nữa cùng ngày thì không ghi gì: một ngày một lần làm.
-- name: DaLam :execrows
INSERT INTO recurring_task_completion (recurring_task_id, done_date) VALUES ($1, $2::text::date)
ON CONFLICT (recurring_task_id, done_date) WHERE voided_at IS NULL DO NOTHING;
