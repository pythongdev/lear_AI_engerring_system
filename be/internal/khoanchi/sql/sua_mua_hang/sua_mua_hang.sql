-- Câu riêng: sua.sql còn được hai cửa khác gọi (chuyển mục, đổi cách chia), để ba ô này ở đó là mỗi lần gọi lại xoá cờ mua nợ.
-- name: SuaMuaHang :exec
UPDATE expense SET supplier_id = $2, document_no = $3, on_credit = $4 WHERE id = $1;
