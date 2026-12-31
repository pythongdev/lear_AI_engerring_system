-- TKY-11: từng đơn tại bàn của các hoá đơn trong khoảng: duyệt lúc nào, đợi bao lâu tới lần đem ra cuối. Việc của trạm sinh ra đúng lúc đơn được duyệt
-- nên giờ sinh sớm nhất là giờ duyệt. thieu_vet: có món không ra bàn (đóng bàn biến việc chưa xong thành cancelled hay
-- discarded), hoặc ra mà không có vết (made → served), nên không biết đợi bao lâu. Suất khách bớt không tính là thiếu. Đơn huỷ và đơn không có việc nào ở trạm thì không có dòng. DocKhachSao dùng cùng phép này cho riêng bàn có chấm sao.
-- Lượt chuyển từ đơn đặt trước (VDB-13) cũng không có dòng: khách đặt từ xa, máy không biết họ ngồi đợi từ lúc nào, và vết của nó mang giờ chuyển.
-- name: DocDoiKy :many
WITH vet AS MATERIALIZED (
  SELECT x.target_row AS viec, max(x.created_at) AS luc FROM record_revision x
  WHERE x.target_table_code = 'station_job' AND x.created_at >= ($1::text::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND x.created_at < (($2::text::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
    AND x.before_image->>'status' = 'made' AND x.after_image->>'status' = 'served'
  GROUP BY x.target_row
)
SELECT b.sale_date::text AS sale_date, b.table_session_id::bigint AS phien, o.id::bigint AS don,
  extract(epoch FROM (min(j.created_at) AT TIME ZONE 'Asia/Ho_Chi_Minh')::time)::bigint AS giay_duyet,
  coalesce(extract(epoch FROM max(v.luc) - min(j.created_at)), 0)::bigint AS giay_doi,
  -- Mỗi (thành phần, trạm) còn phải ra con.quantity × component_quantity cái; vị trí chạy từ 1 nên lọc theo vị trí là đếm đúng số ấy (ADR-191).
  (count(v.viec) FILTER (WHERE j.status = 'served') < count(*) FILTER (WHERE j.order_line_id IS NULL OR j.position <= con.quantity * j.component_quantity))::boolean AS thieu_vet
FROM bill b JOIN sales_order o ON o.table_session_id = b.table_session_id AND o.status <> 'cancelled'
JOIN station_job j ON j.sales_order_id = o.id
LEFT JOIN vet v ON v.viec = j.id
LEFT JOIN order_line_remaining con ON con.id = j.order_line_id
WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
  AND NOT EXISTS (SELECT 1 FROM sales_order_seating c WHERE c.to_sales_order_id = o.id)
GROUP BY b.sale_date, b.table_session_id, o.id
ORDER BY b.sale_date, b.table_session_id, o.id;
