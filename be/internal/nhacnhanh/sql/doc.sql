-- name: Doc :one
SELECT jsonb_build_object('reminders', coalesce((SELECT jsonb_agg(jsonb_build_object('quick_reminder_id', q.id,
  'body', q.body, 'created_by_person_id', q.created_by_person_id, 'created_at', q.created_at) ORDER BY q.id)
  FROM quick_reminder q WHERE q.hidden_at IS NULL), '[]'::jsonb), 'read_at', now())::jsonb AS result;
