-- Còn đồng trả trước nào chưa trả lại: mắt cuối của chuỗi, chưa có mắt nào thì là số đã nhận (I-014). Đơn đã khoá nên không khoản mới nào chen vào.
-- name: VaoBanConTraTruoc :one
SELECT EXISTS (SELECT 1 FROM prepayment p
 LEFT JOIN LATERAL (SELECT u.cash_after_vnd + u.transfer_after_vnd AS con FROM prepayment_use u WHERE u.prepayment_id = p.id ORDER BY u.use_no DESC LIMIT 1) c ON true
 WHERE p.sales_order_id = $1 AND coalesce(c.con, p.cash_vnd + p.transfer_vnd) > 0)::boolean;
