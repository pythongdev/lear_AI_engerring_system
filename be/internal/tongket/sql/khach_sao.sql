-- TKY-08: từng lượt chấm sao còn hiện của các bàn có hoá đơn trong khoảng, kèm lần đợi lâu nhất của bàn ấy: từ lúc một đơn được duyệt tới lần đem ra cuối của
-- đơn ấy (vết made → served), cùng phép với DocDoiKy. giay_doi là -1 khi bàn không có vết đem ra; thieu_vet khi bàn có món không ra hoặc ra không có vết, nên
-- lần đợi thật có thể lâu hơn. Vết tìm theo khoảng giờ của bàn để dùng chỉ mục: tìm theo mã việc là quét cả bảng vết cho từng lượt sao.
-- name: DocKhachSao :many
SELECT b.table_session_id::bigint AS phien, r.stars, coalesce(d.giay, -1)::bigint AS giay_doi, coalesce(d.thieu, false)::boolean AS thieu_vet
FROM bill b JOIN table_session s ON s.id = b.table_session_id
JOIN table_session_rating r ON r.table_session_id = s.id AND r.replaced_at IS NULL AND r.hidden_at IS NULL
CROSS JOIN LATERAL (
  SELECT max(x.giay) AS giay, bool_or(x.thieu) AS thieu FROM (
    SELECT extract(epoch FROM max(v.luc) - min(j.created_at))::bigint AS giay, count(v.viec) FILTER (WHERE j.status = 'served') < count(*) FILTER (WHERE j.order_line_id IS NULL OR j.position <= con.quantity * j.component_quantity) AS thieu
    FROM sales_order o JOIN station_job j ON j.sales_order_id = o.id
    LEFT JOIN (
      SELECT x.target_row AS viec, max(x.created_at) AS luc FROM record_revision x
      WHERE x.target_table_code = 'station_job' AND x.created_at >= s.created_at AND x.created_at < b.booked_at + interval '1 hour'
        AND x.before_image->>'status' = 'made' AND x.after_image->>'status' = 'served'
      GROUP BY x.target_row
    ) v ON v.viec = j.id
    LEFT JOIN order_line_remaining con ON con.id = j.order_line_id
    WHERE o.table_session_id = s.id AND o.status <> 'cancelled'
      AND NOT EXISTS (SELECT 1 FROM sales_order_seating c WHERE c.to_sales_order_id = o.id)
    GROUP BY o.id
  ) x
) d
WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
ORDER BY b.table_session_id, r.id;
