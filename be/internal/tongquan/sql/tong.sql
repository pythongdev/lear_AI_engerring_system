-- ADR-118: ngày của đơn lấy created_at theo timezone phiên, giống phép quy ngày ngayban.
-- Đơn vị bán gồm dòng gốc + mọi dòng con; không chia giá combo, không trừ giảm giá cả đơn.
-- name: Tong :one
WITH don_ngay AS (
 SELECT id FROM sales_order WHERE status <> 'cancelled' AND created_at::date = $1::text::date
), don_nguon AS (
 SELECT id FROM don_ngay
),
 -- tạm tính: đầu
 -- ADR-125: đếm suất đã ra, lấy min qua thành phần của dòng gốc và mọi dòng con. Số suất là phần còn lại sau khi bớt (ADR-191).
don_vi AS (
 SELECT g.id, g.sales_order_id, g.quantity,
        sum(l.line_total_vnd) AS amount_vnd
 FROM order_line_remaining g JOIN don_nguon o ON o.id = g.sales_order_id
 -- Đơn khách gửi chưa duyệt không mang suất nào (shop-facts §6 quy tắc 2), kể cả thành phần không trạm.
 JOIN sales_order da_duyet ON da_duyet.id = g.sales_order_id AND da_duyet.id_if_approved IS NOT NULL
 JOIN order_line_remaining l ON l.id = g.id OR l.parent_order_line_id = g.id
 WHERE g.parent_order_line_id IS NULL
 GROUP BY g.id, g.sales_order_id, g.quantity
), thanh_phan_da_ra AS (
 SELECT d.id, c.id AS component_id,
        floor(count(u.position) FILTER (WHERE u.da_ra_het)::numeric * d.quantity
              / (l.quantity::numeric * c.quantity)) AS so_suat
 FROM don_vi d JOIN order_line_remaining l ON l.id = d.id OR l.parent_order_line_id = d.id
 JOIN order_line_component c ON c.order_line_id = l.id
 LEFT JOIN LATERAL (
   SELECT j.position, bool_and(j.status = 'served') AS da_ra_het
   FROM station_job j WHERE j.order_line_component_id = c.id
   GROUP BY j.position
 ) u ON true
 -- Thành phần không có trạm không tham gia min; vẫn giữ việc đã chụp nếu cấu hình trạm đổi.
 WHERE EXISTS (SELECT 1 FROM menu_component_station m WHERE m.menu_component_id = c.menu_component_id)
    OR EXISTS (SELECT 1 FROM station_job j WHERE j.order_line_component_id = c.id)
 GROUP BY d.id, c.id, d.quantity, l.quantity, c.quantity
), da_ra AS (
 SELECT d.id, d.sales_order_id,
        least(d.quantity, coalesce(min(c.so_suat), d.quantity))::bigint AS served_portions,
        (d.amount_vnd / d.quantity * least(d.quantity, coalesce(min(c.so_suat), d.quantity)))::bigint AS amount_vnd
 FROM don_vi d LEFT JOIN thanh_phan_da_ra c ON c.id = d.id
 GROUP BY d.id, d.sales_order_id, d.quantity, d.amount_vnd
)
 -- tạm tính: cuối
, don_vi_thanh_phan AS (
 SELECT sales_order_id, order_line_id, order_line_component_id, position,
        bool_and(status = 'served') AS da_ra_het
 FROM station_job WHERE status IN ('pending', 'made', 'served')
 GROUP BY sales_order_id, order_line_id, order_line_component_id, position,
          CASE WHEN order_line_component_id IS NULL THEN id END
), thieu AS (
 SELECT g.menu_item_id, g.menu_combo_id, g.item_name AS name,
        count(*) AS ordered, count(*) FILTER (WHERE j.da_ra_het) AS served
 FROM don_vi_thanh_phan j JOIN order_line l ON l.id = j.order_line_id
 JOIN order_line g ON g.id = coalesce(l.parent_order_line_id, l.id)
 JOIN sales_order o ON o.id = j.sales_order_id
 LEFT JOIN table_session s ON s.id = o.table_session_id
 WHERE o.status <> 'cancelled' AND (o.status = 'in_progress' OR s.status <> 'closed')
 GROUP BY g.menu_item_id, g.menu_combo_id, g.item_name
 HAVING count(*) FILTER (WHERE j.da_ra_het) < count(*)
)
SELECT jsonb_build_object(
 'serving', (SELECT count(*) FROM table_session WHERE status <> 'closed'),
 'served_banh', (SELECT count(*) FROM don_vi_thanh_phan j JOIN don_ngay o ON o.id = j.sales_order_id
                 JOIN order_line_component c ON c.id = j.order_line_component_id
                 WHERE j.da_ra_het AND c.takes_filling),
 'minimum_banh', (SELECT minimum_banh FROM daily_minimum WHERE sale_date = $1::text::date),
 'minimum_workers', (SELECT minimum_workers FROM daily_minimum WHERE sale_date = $1::text::date),
 'amount_vnd', coalesce((SELECT sum(amount_vnd) FROM da_ra), 0),
 'menu_items', coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY menu_item_id, menu_combo_id, name) FROM thieu t), '[]'::jsonb)
)::jsonb AS result;
