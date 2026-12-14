-- ADR-148 · ADR-158: mốc là khoá nhỏ nhất của đơn đủ điều kiện trong phiên; lượt trước là đơn khác phiên, mọi kênh, trong ngày bán.
-- name: LuotTruoc :one
WITH moc AS (
 SELECT (
   SELECT sales_order_queue_key(o.id)
   FROM sales_order o
   WHERE o.table_session_id = $1::bigint
     AND o.id_if_approved IS NOT NULL AND o.status <> 'cancelled'
     AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
   ORDER BY sales_order_queue_key(o.id)
   LIMIT 1
 ) AS key
)
SELECT (moc.key IS NOT NULL)::boolean AS has_anchor, (
 SELECT count(*) FROM sales_order o
 WHERE o.table_session_id IS DISTINCT FROM $1::bigint
   AND o.id_if_approved IS NOT NULL AND o.status NOT IN ('cancelled', 'delivering', 'completed')
   AND sales_order_queue_key(o.id) < moc.key
   AND o.created_at >= $2::text::date
   AND o.created_at < $2::text::date + 1
   AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
)::bigint AS orders_ahead FROM moc;
