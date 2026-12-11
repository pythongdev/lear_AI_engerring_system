-- DKL-02 · ADR-157: mốc là chính đơn (đơn web theo dõi ở /khach/don). Không mốc khi đơn chưa duyệt, đã huỷ, đang giao
-- hay xong, không còn việc pending/made, hoặc thuộc ngày bán khác. Lượt trước là đơn khác, mọi kênh, cùng điều kiện
-- với LuotTruoc của bàn QR (ADR-153 điểm 3), chỉ thay "khác phiên" bằng "khác đơn".
-- name: LuotTruocDon :one
WITH moc AS (
 SELECT max(o.created_at) AS at
 FROM sales_order o
 WHERE o.id = $1::bigint
   AND o.id_if_approved IS NOT NULL AND o.status NOT IN ('cancelled', 'delivering', 'completed')
   AND o.created_at >= $2::text::date
   AND o.created_at < $2::text::date + 1
   AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
)
SELECT (moc.at IS NOT NULL)::boolean AS has_anchor, (
 SELECT count(*) FROM sales_order o
 WHERE o.id <> $1::bigint
   AND o.id_if_approved IS NOT NULL AND o.status NOT IN ('cancelled', 'delivering', 'completed')
   AND o.created_at < moc.at
   AND o.created_at >= $2::text::date
   AND o.created_at < $2::text::date + 1
   AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
)::bigint AS orders_ahead FROM moc;
