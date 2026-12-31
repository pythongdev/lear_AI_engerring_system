-- TKY-21: mỗi đơn tại bàn của các hoá đơn trong khoảng, mỗi trạm làm xong lúc nào, tính bằng giây từ lúc đơn được duyệt. Lúc xong đọc từ mẻ quầy bấm *đã làm
-- xong*; món lấy sang từ đơn khác thì có thể xong trước lúc duyệt, khi ấy là 0. giay_xong là -1 khi trạm có món không có mẻ: không biết trạm ấy xong lúc nào.
-- Cùng tập đơn với DocDoiKy, nên cùng `don` là cùng một lần đợi.
-- Trạm mà khách đã bớt hết phần thì không có lần đợi nào (ADR-191); so số cái như DocDoiKy.
-- name: DocKhauKy :many
SELECT o.id::bigint AS don, j.station_code,
  (CASE WHEN count(m.made_at) < count(*) FILTER (WHERE j.order_line_id IS NULL OR j.position <= con.quantity * j.component_quantity) THEN -1 ELSE greatest(extract(epoch FROM max(m.made_at) - min(d.duyet)), 0) END)::bigint AS giay_xong
FROM bill b JOIN sales_order o ON o.table_session_id = b.table_session_id AND o.status <> 'cancelled'
CROSS JOIN LATERAL (SELECT min(x.created_at) AS duyet FROM station_job x WHERE x.sales_order_id = o.id) d
JOIN station_job j ON j.sales_order_id = o.id
LEFT JOIN production_batch_item i ON i.live_station_job_id = j.id
LEFT JOIN production_batch m ON m.id = i.production_batch_id
LEFT JOIN order_line_remaining con ON con.id = j.order_line_id
WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
  AND NOT EXISTS (SELECT 1 FROM sales_order_seating c WHERE c.to_sales_order_id = o.id)
GROUP BY o.id, j.station_code
HAVING count(*) FILTER (WHERE j.order_line_id IS NULL OR j.position <= con.quantity * j.component_quantity) > 0
ORDER BY o.id, j.station_code;
