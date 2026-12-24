-- N4: đơn giao tận nơi đã nhận, chưa đi giao, hẹn tới hết ngày bán ấy; đơn đặt trước cho ngày sau không tính.
-- name: DonGiaoChuaDi :one
SELECT count(*) FROM sales_order o
WHERE o.is_door_delivery AND o.status IN ('confirmed', 'in_progress')
  AND coalesce(o.customer_needed_at, o.created_at)::date <= $1::text::date;
