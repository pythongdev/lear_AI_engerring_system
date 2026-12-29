-- name: PhanChon :many
SELECT worker_person_id, section_code FROM training_section_choice WHERE hidden_at IS NULL AND ($1::bigint = 0 OR worker_person_id = $1);
