-- name: PhienTheoMa :one
SELECT id FROM table_session WHERE rating_ref = $1;
