-- DKL-02 · ADR-157 · ADR-158: mốc là khoá chung của chính đơn (đơn web theo dõi ở /khach/don). Không mốc khi đơn chưa duyệt, đã huỷ, đang giao
-- hay xong, không còn việc pending/made, hoặc thuộc ngày bán khác. Lượt trước là đơn khác, mọi kênh, cùng điều kiện
-- với LuotTruoc của bàn QR (ADR-153 điểm 3), chỉ thay "khác phiên" bằng "khác đơn".
-- name: LuotTruocDon :one
WITH moc AS (
 SELECT (
   SELECT sales_order_queue_key(o.id)
   FROM sales_order o
   WHERE o.id = $1::bigint
     AND o.id_if_approved IS NOT NULL AND o.status NOT IN ('cancelled', 'delivering', 'completed')
     AND o.created_at >= $2::text::date
     AND o.created_at < $2::text::date + 1
     AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
 ) AS key
)
SELECT (moc.key IS NOT NULL)::boolean AS has_anchor, (
 SELECT count(*) FROM sales_order o
 WHERE o.id <> $1::bigint
   AND o.id_if_approved IS NOT NULL AND o.status NOT IN ('cancelled', 'delivering', 'completed')
   AND sales_order_queue_key(o.id) < moc.key
   AND o.created_at >= $2::text::date
   AND o.created_at < $2::text::date + 1
   AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
)::bigint AS orders_ahead FROM moc;
