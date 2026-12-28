-- Khoá việc chưa ẩn: đánh dấu và ẩn cùng lúc thì lần sau thấy kết quả lần trước.
-- name: KhoaViec :one
SELECT name, interval_days FROM recurring_task WHERE id = $1 AND hidden_at IS NULL FOR UPDATE;
