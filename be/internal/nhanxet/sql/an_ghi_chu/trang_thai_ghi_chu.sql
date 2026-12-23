-- name: TrangThaiGhiChu :one
SELECT (hidden_at IS NOT NULL)::boolean AS da_an FROM table_session_note WHERE id = $1 FOR UPDATE;
