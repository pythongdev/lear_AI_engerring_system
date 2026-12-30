-- Hoá đơn mang ghi chú khách trả từ hôm trước của một ngày bán; két ngày ấy không có tiền này (VDB-10, ADR-188 điểm 6).
-- name: KhoanTraTuTruoc :many
SELECT b.id, b.paid_earlier_date, b.cash_vnd, b.transfer_vnd,
       ARRAY(SELECT t.label FROM table_session_member m JOIN dining_table t ON t.id = m.dining_table_id
             WHERE m.table_session_id = b.table_session_id ORDER BY t.id)::text[] AS tables
FROM bill b WHERE b.sale_date = $1::text::date AND b.paid_earlier_date IS NOT NULL ORDER BY b.id;
