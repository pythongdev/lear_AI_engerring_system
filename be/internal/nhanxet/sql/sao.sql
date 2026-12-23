-- name: Sao :one
SELECT jsonb_build_object('table_session_rating_id', r.id, 'stars', r.stars, 'created_at', r.created_at, 'hidden_at', r.hidden_at,
  'hidden_by_person_id', r.hidden_by_person_id, 'hidden_reason', r.hidden_reason)::jsonb AS result
FROM table_session_rating r WHERE r.id = $1;
