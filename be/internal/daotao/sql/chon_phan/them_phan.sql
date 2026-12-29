-- name: ThemPhan :exec
INSERT INTO training_section_choice (worker_person_id, section_code) VALUES ($1, $2)
ON CONFLICT (worker_person_id, section_code) WHERE hidden_at IS NULL DO NOTHING;
