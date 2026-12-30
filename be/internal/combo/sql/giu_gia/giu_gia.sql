-- name: GiuGia :one
INSERT INTO menu_combo_price_decision (menu_combo_id, undone_menu_combo_price_decision_id) VALUES ($1, NULLIF($2::bigint, 0)) RETURNING id;
