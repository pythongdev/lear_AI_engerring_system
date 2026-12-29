-- Mỗi ngày của khoảng đúng một dòng, kể cả ngày nghỉ. Tiền và số đơn cùng phép của DocTongKet: hoá đơn theo ngày hoá đơn, trừ hoàn
-- theo ngày hoàn (I-014). weather_codes null là chưa ghi thời tiết, khác với đã ghi mà không tick ô nào.
-- name: DocTungNgay :many
SELECT n.d::date::text AS sale_date,
  (COALESCE(b.vnd, 0) - COALESCE(r.vnd, 0))::bigint AS total_vnd, COALESCE(b.so, 0)::bigint AS order_count,
  (w.id IS NOT NULL)::boolean AS co_troi,
  array_remove(ARRAY[
    CASE WHEN w.sunny THEN 'nang' END, CASE WHEN w.rainy THEN 'mua' END, CASE WHEN w.cold THEN 'ret' END,
    CASE WHEN w.humid THEN 'nom' END, CASE WHEN w.strong_wind THEN 'gio_to' END]::text[], NULL)::text[] AS weather_codes
FROM generate_series($1::text::date, $2::text::date, interval '1 day') AS n(d)
LEFT JOIN (SELECT sale_date, sum(due_vnd - discount_vnd) AS vnd, count(*) AS so FROM bill
  WHERE sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY sale_date) b ON b.sale_date = n.d::date
LEFT JOIN (SELECT sale_date, sum(amount_vnd) AS vnd FROM refund
  WHERE sale_date BETWEEN $1::text::date AND $2::text::date AND bill_id IS NOT NULL GROUP BY sale_date) r ON r.sale_date = n.d::date
LEFT JOIN weather_day w ON w.sale_date = n.d::date
ORDER BY n.d;
