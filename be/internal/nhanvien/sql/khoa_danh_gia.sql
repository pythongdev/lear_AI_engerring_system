-- name: KhoaDanhGia :one
SELECT hidden_at FROM staff_review WHERE id = $1 FOR UPDATE;
