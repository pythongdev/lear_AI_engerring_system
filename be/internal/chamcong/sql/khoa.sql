-- name: Khoa :one
SELECT cancelled_at FROM attendance_day WHERE id = $1 FOR UPDATE;
