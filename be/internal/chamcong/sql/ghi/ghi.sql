-- name: Ghi :one
INSERT INTO attendance_day (worker_person_id, work_date, arrived_at) VALUES ($1, $2, $3) RETURNING id;
