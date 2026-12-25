-- name: KhoaThuong :one
SELECT worker_person_id, amount_vnd, paid_date, spread_days FROM holiday_bonus WHERE id = $1 FOR UPDATE;
