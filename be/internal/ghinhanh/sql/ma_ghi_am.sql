-- name: MaGhiAm :one
SELECT (n.done_at IS NOT NULL OR n.hidden_at IS NOT NULL)::boolean AS dong, r.file_code
FROM quick_note n LEFT JOIN quick_note_recording r ON r.quick_note_id = n.id WHERE n.id = $1;
