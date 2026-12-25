-- name: SuaThuong :exec
UPDATE holiday_bonus SET worker_person_id = $2, amount_vnd = $3, paid_date = $4::text::date, spread_days = $5
WHERE id = $1;
