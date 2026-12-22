-- name: SaoCuaMay :one
SELECT coalesce((SELECT r.stars FROM table_session_rating r WHERE r.table_session_id = $1 AND r.device_key = $2 AND r.replaced_at IS NULL), 0)::integer AS stars;
