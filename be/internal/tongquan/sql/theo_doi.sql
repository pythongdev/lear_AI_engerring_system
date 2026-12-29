-- VDB-07 (ADR-188 điểm 3; trước là LuotTruoc của ADR-148 điểm 3): hàng chờ chung của ngày bán — mọi đơn mọi kênh đã duyệt, chưa giao đi, còn việc
-- trạm chưa ra — xếp bằng khoá chung sales_order_queue_key. Bảng quán bày đúng hàng này, orders_ahead của bàn đếm trên đúng hàng này. LuotTruocDon ở
-- luot_truoc_don.sql giữ cùng điều kiện cho một đơn ngoài bàn; TestI004_LuotTruocKhopViTriHangQuan so hai bên.
-- name: HangChung :many
SELECT o.id AS sales_order_id, o.table_session_id, o.channel_code, o.created_at AS sent_at,
 sales_order_arrived_at(o.id)::timestamptz AS arrived_at, u.marked_at AS urgent_since
FROM sales_order o LEFT JOIN sales_order_urgency u ON u.sales_order_id = o.id AND u.cleared_at IS NULL
WHERE o.id_if_approved IS NOT NULL AND o.status NOT IN ('cancelled', 'delivering', 'completed')
  AND o.created_at >= $1::text::date
  AND o.created_at < $1::text::date + 1
  AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
ORDER BY sales_order_queue_key(o.id);
