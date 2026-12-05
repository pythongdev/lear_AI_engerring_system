-- name: SuaNgayBatDau :one
UPDATE person SET start_date = $2 WHERE id = $1
RETURNING id, display_name, start_date;
