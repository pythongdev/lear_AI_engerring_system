-- Thứ được hỏi lịch sử giá có thật không; $1 là tên bảng như ở lich_su_gia.sql (SMN-16).
-- name: CoThuCoGia :one
SELECT (CASE $1::text WHEN 'menu_component' THEN EXISTS (SELECT 1 FROM menu_component WHERE id = $2::bigint)
  WHEN 'menu_option' THEN EXISTS (SELECT 1 FROM menu_option WHERE id = $2::bigint)
  ELSE EXISTS (SELECT 1 FROM menu_combo WHERE id = $2::bigint) END)::boolean AS co;
