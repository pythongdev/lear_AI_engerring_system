-- name: Luot :one
SELECT jsonb_build_object('quick_reminder_send_id', s.id, 'quick_reminder_id', s.quick_reminder_id,
  'submission_code', s.submission_code, 'sent_at', s.created_at, 'messages', coalesce((
  SELECT jsonb_agg(jsonb_build_object('station_message_id', m.id, 'sender_person_id', m.sender_person_id,
    'sender_name', ps.display_name, 'recipient_person_id', m.recipient_person_id, 'recipient_name', pr.display_name,
    'work_code', m.work_code, 'body', m.body, 'dining_table_id', m.dining_table_id,
    'reply_to_message_id', m.reply_to_message_id, 'created_at', m.created_at) ORDER BY m.id)
  FROM station_message m JOIN person ps ON ps.id = m.sender_person_id LEFT JOIN person pr ON pr.id = m.recipient_person_id
  WHERE m.submission_code LIKE s.submission_code || ':%'), '[]'::jsonb))::jsonb AS result
FROM quick_reminder_send s WHERE s.id = $1;
