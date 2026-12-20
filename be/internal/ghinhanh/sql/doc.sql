-- name: Doc :one
SELECT jsonb_build_object('sale_date', to_char($1::date, 'YYYY-MM-DD'), 'read_at', now(),
  'notes', coalesce((SELECT jsonb_agg(jsonb_build_object('quick_note_id', n.id, 'sale_date', to_char(n.sale_date, 'YYYY-MM-DD'),
    'body', n.body, 'created_by_person_id', n.created_by_person_id, 'created_at', n.created_at, 'done_at', n.done_at,
    'done_by_person_id', n.done_by_person_id,
    'has_recording', (n.done_at IS NULL AND n.hidden_at IS NULL AND EXISTS (SELECT 1 FROM quick_note_recording r WHERE r.quick_note_id = n.id))) ORDER BY n.id)
  FROM quick_note n WHERE n.sale_date = $1::date AND n.hidden_at IS NULL
    AND (NOT $2::boolean OR n.done_at IS NULL)), '[]'::jsonb))::jsonb AS result;
