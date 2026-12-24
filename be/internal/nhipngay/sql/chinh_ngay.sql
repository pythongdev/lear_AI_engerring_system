-- ADR-165 Sửa đổi 2026-12-24: đơn của chính ngày được hỏi, đã duyệt và chưa huỷ, kể cả chưa thu tiền.
-- name: DocChinhNgay :many
WITH don AS (
  SELECT (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh') AS moc_vn
  FROM sales_order o
  WHERE o.id_if_approved IS NOT NULL AND o.status <> 'cancelled'
    AND o.created_at >= (($1::text::date + time '06:00') AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND o.created_at < (($1::text::date + time '11:00') AT TIME ZONE 'Asia/Ho_Chi_Minh')
)
SELECT ((EXTRACT(HOUR FROM moc_vn)::int - 6) * 2 + (EXTRACT(MINUTE FROM moc_vn)::int / 30))::int AS o_gio,
       count(*)::bigint AS so_don
FROM don GROUP BY o_gio ORDER BY o_gio;
