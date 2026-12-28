-- name: ThemMoi :one
INSERT INTO supplier (name) VALUES ($1) RETURNING id;
