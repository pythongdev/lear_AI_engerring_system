-- name: GhiChu :one
SELECT jsonb_build_object('table_session_note_id', n.id, 'table_session_id', n.table_session_id, 'person_id', n.person_id,
  'person_name', p.display_name, 'body', n.body, 'created_at', n.created_at, 'hidden_at', n.hidden_at,
  'hidden_by_person_id', n.hidden_by_person_id, 'hidden_reason', n.hidden_reason)::jsonb AS result
FROM table_session_note n JOIN person p ON p.id = n.person_id WHERE n.id = $1;
