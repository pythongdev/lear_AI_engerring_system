-- name: Cham :one
INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES ($1, $2, $3) RETURNING stars, created_at;
