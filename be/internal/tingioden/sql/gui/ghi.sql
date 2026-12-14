-- name: Gui :one
INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code)
VALUES ($1, $2, $3, $4) RETURNING id;
