-- name: DatMuc :one
INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd)
VALUES ($1, $2, $3)
RETURNING id;
