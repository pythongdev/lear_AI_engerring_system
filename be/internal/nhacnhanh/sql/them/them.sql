-- name: Them :one
INSERT INTO quick_reminder (body) VALUES ($1) RETURNING id;
