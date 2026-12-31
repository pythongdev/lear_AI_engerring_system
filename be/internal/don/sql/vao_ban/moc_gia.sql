-- Mốc khoá giá của từng dòng gốc, cùng thứ tự với DocDon.
-- name: VaoBanMocGia :many
SELECT priced_at FROM order_line WHERE sales_order_id = $1 AND parent_order_line_id IS NULL ORDER BY id;
