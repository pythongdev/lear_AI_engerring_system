-- name: Thay :execrows
UPDATE table_session_rating SET replaced_at = now() WHERE table_session_id = $1 AND device_key = $2 AND replaced_at IS NULL;
