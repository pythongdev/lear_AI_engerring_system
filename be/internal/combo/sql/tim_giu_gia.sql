-- Lần giữ giá sau cùng còn hiệu lực của combo, và lần được hỏi có thuộc combo ấy không.
-- name: TimGiuGia :one
SELECT EXISTS (SELECT 1 FROM menu_combo_price_decision d WHERE d.id = $2::bigint AND d.menu_combo_id = $1::bigint AND d.undone_menu_combo_price_decision_id IS NULL)::boolean AS co,
 COALESCE((SELECT max(d.id) FROM menu_combo_price_decision d WHERE d.menu_combo_id = $1::bigint AND d.undone_menu_combo_price_decision_id IS NULL
   AND NOT EXISTS (SELECT 1 FROM menu_combo_price_decision u WHERE u.undone_menu_combo_price_decision_id = d.id)), 0)::bigint AS cuoi;
