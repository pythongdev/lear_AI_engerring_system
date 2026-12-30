-- Món mới sinh ra đã ngừng bán: chủ quán soát rồi mới Bắt đầu bán (ADR-190 điểm 8).
-- name: ThemMon :one
INSERT INTO menu_item (name, discontinued_at) VALUES ($1, now()) RETURNING id, name;
