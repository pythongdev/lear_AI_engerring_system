-- name: GhiAm :one
INSERT INTO quick_note_recording (quick_note_id, file_code, byte_size) VALUES ($1, $2, $3) RETURNING id;
