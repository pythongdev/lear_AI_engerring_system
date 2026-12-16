-- name: ThemLuot :one
INSERT INTO quick_reminder_send (quick_reminder_id, submission_code) VALUES ($1, $2) RETURNING id;
