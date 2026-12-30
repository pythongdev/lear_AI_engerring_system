-- name: KhoaDangDung :many
SELECT id FROM menu_category WHERE hidden_at IS NULL ORDER BY id FOR UPDATE;
