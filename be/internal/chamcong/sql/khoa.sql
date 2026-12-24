-- name: Khoa :one
SELECT cancelled_at, work_date, arrived_at, left_at FROM attendance_day WHERE id = $1 FOR UPDATE;
