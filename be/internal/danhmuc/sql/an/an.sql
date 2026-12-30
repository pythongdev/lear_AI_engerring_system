-- Ẩn ($2 = true) hoặc hiện lại ($2 = false): một cửa cho hai cột ẩn, như menu/an_lua_chon (ADR-190 điểm 7).
-- name: DatAn :exec
UPDATE menu_category SET hidden_at = CASE WHEN $2::boolean THEN now() END,
 hidden_by_person_id = CASE WHEN $2::boolean THEN actor_person_id() END WHERE id = $1;
