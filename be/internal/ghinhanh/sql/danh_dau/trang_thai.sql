-- name: TrangThai :one
SELECT (done_at IS NOT NULL)::boolean AS done FROM quick_note WHERE id = $1 AND hidden_at IS NULL FOR UPDATE;
