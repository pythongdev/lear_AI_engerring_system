-- Combo mới sinh ra đã ẩn: chủ quán soát rồi mới Bắt đầu bán (ADR-190 điểm 8).
-- name: Them :one
INSERT INTO menu_combo (name, price_vnd, hidden_at, hidden_by_person_id) VALUES ($1, $2, now(), actor_person_id()) RETURNING id;
