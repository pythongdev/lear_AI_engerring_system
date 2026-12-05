-- name: KhoaGhiChu :one
SELECT hidden_at FROM staff_note WHERE id = $1 FOR UPDATE;
