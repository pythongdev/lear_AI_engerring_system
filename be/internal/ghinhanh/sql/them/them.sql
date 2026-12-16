-- name: Them :one
INSERT INTO quick_note (body) VALUES ($1) RETURNING id;
