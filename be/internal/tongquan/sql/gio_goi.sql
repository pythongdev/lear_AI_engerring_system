-- Các mốc của mỗi phiên chưa đóng, đọc một lần cho cả bảng. first_ordered_at (VH-02): đơn đã duyệt, chưa huỷ, sớm nhất, cùng tập đơn với
-- lines của bảng vận hành. VDB-07: arrived_at là giờ khách tới, cùng hàm với khoá xếp hàng; awaiting_payment_since là lần chuyển sang chờ trả
-- tiền gần nhất, đọc từ vết của phiên (ADR-092), chỉ khi phiên đang chờ trả tiền.
-- name: MocCacPhien :many
SELECT s.id AS table_session_id, s.created_at AS opened_at, table_session_arrived_at(s.id)::timestamptz AS arrived_at,
 (SELECT min(o.created_at) FROM sales_order o
  WHERE o.table_session_id = s.id AND o.id_if_approved IS NOT NULL AND o.status <> 'cancelled')::timestamptz AS first_ordered_at,
 (SELECT max(r.created_at) FROM record_revision r
  WHERE s.status = 'awaiting_payment' AND r.target_table_code = 'table_session' AND r.target_row = s.id AND r.created_at >= s.created_at
    AND r.before_image->>'status' <> 'awaiting_payment' AND r.after_image->>'status' = 'awaiting_payment')::timestamptz AS awaiting_payment_since
FROM table_session s WHERE s.status <> 'closed';
