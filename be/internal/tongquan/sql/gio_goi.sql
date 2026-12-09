-- VH-02: giờ khách gọi của phiên = mốc tạo đơn đã duyệt, chưa huỷ, sớm nhất — cùng tập đơn với lines của bảng vận hành.
-- name: GioGoiPhien :one
SELECT min(o.created_at)::timestamptz AS first_ordered_at
FROM sales_order o
WHERE o.table_session_id = $1::bigint
  AND o.id_if_approved IS NOT NULL AND o.status <> 'cancelled';
