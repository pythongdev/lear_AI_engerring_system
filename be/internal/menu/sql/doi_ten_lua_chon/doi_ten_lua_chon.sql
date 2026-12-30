-- Cửa menu/doi_ten_lua_chon (SMN-18, lớp chu_quan); người và lý do đã khai trong giao dịch. Tên đã chụp trên đơn cũ không đổi (I-009).
-- name: DoiTenLuaChon :one
UPDATE menu_option SET name = $2 WHERE id = $1 RETURNING id, name;
