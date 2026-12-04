-- name: Huy :exec
UPDATE attendance_day SET cancelled_at = now(), cancelled_by_person_id = actor_person_id(), cancel_note = $2 WHERE id = $1;
