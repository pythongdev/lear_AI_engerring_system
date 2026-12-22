-- name: TrangThaiSao :one
SELECT (hidden_at IS NOT NULL)::boolean AS da_an FROM table_session_rating WHERE id = $1 FOR UPDATE;
