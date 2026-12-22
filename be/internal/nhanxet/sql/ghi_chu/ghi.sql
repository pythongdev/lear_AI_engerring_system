-- name: Ghi :one
INSERT INTO table_session_note (table_session_id, body) VALUES ($1, $2) RETURNING id;
