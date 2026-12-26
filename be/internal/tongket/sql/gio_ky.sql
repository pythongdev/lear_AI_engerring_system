-- TKY-06: đơn của từng ngày trong khoảng, theo ô nửa giờ 06:00–11:00. Cùng tập đơn với DocNhipNgay (ADR-165): chưa huỷ, đã có hoá đơn; đếm theo
-- giờ gọi món.
-- name: DocGioKy :many
WITH don AS (
  SELECT (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh') AS moc
  FROM sales_order o
  WHERE o.status <> 'cancelled'
    AND o.created_at >= ($1::text::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND o.created_at < (($2::text::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND (EXISTS (SELECT 1 FROM bill b WHERE b.sales_order_id = o.id)
      OR (o.table_session_id IS NOT NULL AND EXISTS (SELECT 1 FROM bill b WHERE b.table_session_id = o.table_session_id)))
)
SELECT moc::date::text AS ngay, ((EXTRACT(HOUR FROM moc)::int - 6) * 2 + EXTRACT(MINUTE FROM moc)::int / 30)::int AS o_gio, count(*)::bigint AS so_don
FROM don WHERE moc::time >= time '06:00' AND moc::time < time '11:00'
GROUP BY 1, 2 ORDER BY 1, 2;
