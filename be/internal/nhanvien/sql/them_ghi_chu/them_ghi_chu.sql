-- name: ThemGhiChu :one
INSERT INTO staff_note (worker_person_id, body) VALUES ($1, $2) RETURNING id;
