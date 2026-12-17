-- name: Ghi :one
INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd)
VALUES ($1, $2, $3, $4)
RETURNING id;
