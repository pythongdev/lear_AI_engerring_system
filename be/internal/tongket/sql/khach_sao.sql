-- TKY-08: từng lượt chấm sao còn hiện của các bàn có hoá đơn trong khoảng, kèm lần đợi lâu nhất của bàn ấy: từ lúc gọi một đơn tới lần đem ra cuối của
-- đơn ấy (vết made → served), cùng mốc đầu với luật N7. giay_doi là -1 khi bàn không có vết đem ra. Vết tìm theo khoảng giờ của bàn để dùng chỉ mục.
-- name: DocKhachSao :many
SELECT b.table_session_id::bigint AS phien, r.stars, coalesce((
    SELECT max(extract(epoch FROM v.luc - o.created_at))::bigint
    FROM (SELECT j.sales_order_id, max(x.created_at) AS luc FROM record_revision x JOIN station_job j ON j.id = x.target_row
      WHERE x.target_table_code = 'station_job' AND x.created_at >= s.created_at AND x.created_at < b.booked_at + interval '1 hour'
        AND x.before_image->>'status' = 'made' AND x.after_image->>'status' = 'served'
        AND j.sales_order_id IN (SELECT id FROM sales_order WHERE table_session_id = s.id AND status <> 'cancelled')
      GROUP BY j.sales_order_id) v JOIN sales_order o ON o.id = v.sales_order_id
  ), -1)::bigint AS giay_doi
FROM bill b JOIN table_session s ON s.id = b.table_session_id
JOIN table_session_rating r ON r.table_session_id = s.id AND r.replaced_at IS NULL AND r.hidden_at IS NULL
WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
ORDER BY b.table_session_id, r.id;
