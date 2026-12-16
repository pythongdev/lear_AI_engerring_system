-- name: Cau :one
SELECT jsonb_build_object('quick_reminder_id', q.id, 'body', q.body, 'created_by_person_id', q.created_by_person_id,
  'created_at', q.created_at)::jsonb AS result FROM quick_reminder q WHERE q.id = $1;
