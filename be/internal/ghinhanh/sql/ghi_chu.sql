-- name: GhiChu :one
SELECT jsonb_build_object('quick_note_id', n.id, 'sale_date', to_char(n.sale_date, 'YYYY-MM-DD'), 'body', n.body,
  'created_by_person_id', n.created_by_person_id, 'created_at', n.created_at, 'done_at', n.done_at,
  'done_by_person_id', n.done_by_person_id,
    'has_recording', (n.done_at IS NULL AND n.hidden_at IS NULL AND EXISTS (SELECT 1 FROM quick_note_recording r WHERE r.quick_note_id = n.id)))::jsonb AS result FROM quick_note n WHERE n.id = $1;
