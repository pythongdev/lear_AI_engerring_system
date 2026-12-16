-- name: LuotCu :one
SELECT id, quick_reminder_id FROM quick_reminder_send WHERE submission_code = $1;
