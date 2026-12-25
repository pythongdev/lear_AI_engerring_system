-- name: GhiThuong :one
INSERT INTO holiday_bonus (worker_person_id, amount_vnd, paid_date, spread_days)
VALUES ($1, $2, $3::text::date, $4)
RETURNING id;
