-- name: DocNhipNgay :many
WITH mau AS (
  SELECT ($1::text::date - offs)::date AS ngay
  FROM unnest(ARRAY[28, 21, 14, 7]) AS offs
),
don AS (
  SELECT (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh') AS moc_vn
  FROM sales_order o
  WHERE o.status <> 'cancelled'
    AND o.created_at >= (($1::text::date - 28)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND o.created_at < (($1::text::date - 6)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND (
      EXISTS (SELECT 1 FROM bill b WHERE b.sales_order_id = o.id)
      OR (o.table_session_id IS NOT NULL AND EXISTS (SELECT 1 FROM bill b WHERE b.table_session_id = o.table_session_id))
    )
)
SELECT
  to_char(d.moc_vn::date, 'YYYY-MM-DD') AS ngay,
  ((EXTRACT(HOUR FROM d.moc_vn)::int - 6) * 2 + (EXTRACT(MINUTE FROM d.moc_vn)::int / 30))::int AS o_gio,
  count(*)::bigint AS so_don
FROM don d
JOIN mau m ON m.ngay = d.moc_vn::date
WHERE d.moc_vn::time >= time '06:00'
  AND d.moc_vn::time < time '11:00'
GROUP BY d.moc_vn::date, o_gio
ORDER BY d.moc_vn::date, o_gio;
