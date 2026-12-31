-- I-014: chỉ bill và refund của bill góp vào doanh thu, theo ngày từng bản ghi. Tiền giảm cả đơn không phải doanh thu (ADR-098 điểm 2).
-- name: DocTongKet :one
WITH bills AS (
 SELECT b.id, b.table_session_id, b.sales_order_id, b.due_vnd - b.discount_vnd AS due_vnd, b.person_id,
        CASE WHEN b.table_session_id IS NOT NULL THEN 'table_session' ELSE o.channel_code END AS group_code
 FROM bill b LEFT JOIN sales_order o ON o.id = b.sales_order_id
 WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
), period_refunds AS (
 SELECT bill_id, amount_vnd, person_id FROM refund
 WHERE sale_date BETWEEN $1::text::date AND $2::text::date
), bill_refunds AS (
 SELECT r.amount_vnd,
        CASE WHEN b.table_session_id IS NOT NULL THEN 'table_session' ELSE o.channel_code END AS group_code
 FROM period_refunds r JOIN bill b ON b.id = r.bill_id
 LEFT JOIN sales_order o ON o.id = b.sales_order_id
), revenue AS (
 SELECT coalesce(sum(due_vnd) FILTER (WHERE table_session_id IS NOT NULL),0)::bigint AS table_session_vnd,
        coalesce(sum(due_vnd) FILTER (WHERE sales_order_id IS NOT NULL),0)::bigint AS standalone_vnd,
        (SELECT coalesce(sum(amount_vnd),0)::bigint FROM bill_refunds) AS refunds_vnd
 FROM bills
), channel_amounts AS (
 SELECT group_code, due_vnd AS amount_vnd FROM bills
 UNION ALL
 SELECT group_code, -amount_vnd FROM bill_refunds
), channel_groups AS (
 SELECT 1 AS position, 'table_session'::text AS group_code
 UNION ALL SELECT 2, 'delivery'
 UNION ALL SELECT 3, 'pickup'
 UNION ALL SELECT 4, 'phone_preorder'
), channels AS (
 -- TQ3-09: đơn là hoá đơn, cùng phép đếm với order_count của cả khoảng.
 SELECT g.position, g.group_code, coalesce(sum(a.amount_vnd),0)::bigint AS total_vnd,
        (SELECT count(*) FROM bills b WHERE b.group_code = g.group_code) AS order_count
 FROM channel_groups g
 LEFT JOIN channel_amounts a ON a.group_code = g.group_code
 GROUP BY g.position, g.group_code
), orders AS (
 SELECT o.id FROM bills b JOIN sales_order o ON o.id = b.sales_order_id
 WHERE o.status <> 'cancelled'
 UNION
 SELECT o.id FROM bills b JOIN sales_order o ON o.table_session_id = b.table_session_id
 WHERE o.status <> 'cancelled'
), sold_components AS (
 -- TQ3-09: thành phần đã chụp của đúng tập orders; dòng con của combo giữ số suất đã nhân sẵn.
 SELECT c.menu_component_id, m.name, sum(l.quantity::bigint * c.quantity)::bigint AS quantity
 FROM order_line_remaining l JOIN orders o ON o.id = l.sales_order_id
 JOIN order_line_component c ON c.order_line_id = l.id JOIN menu_component m ON m.id = c.menu_component_id
 GROUP BY c.menu_component_id, m.name
), items AS (
 -- is_portion: bếp làm ra từ hai loại thứ trở lên (shop-facts §4.5), không suy theo tên.
 SELECT l.menu_item_id, m.name, sum(l.quantity)::bigint AS quantity,
        (SELECT count(*) FROM menu_item_component c WHERE c.menu_item_id = l.menu_item_id AND c.retired_at IS NULL) >= 2 AS is_portion
 FROM order_line_remaining l JOIN orders o ON o.id = l.sales_order_id JOIN menu_item m ON m.id = l.menu_item_id
 GROUP BY l.menu_item_id, m.name
), combos AS (
 SELECT l.menu_combo_id, m.name, sum(l.quantity)::bigint AS quantity
 FROM order_line_remaining l JOIN orders o ON o.id = l.sales_order_id JOIN menu_combo m ON m.id = l.menu_combo_id
 GROUP BY l.menu_combo_id, m.name
), work AS (
 SELECT worker_person_id AS person_id, count(*) AS work_days FROM attendance_day
 WHERE work_date BETWEEN $1::text::date AND $2::text::date AND cancelled_at IS NULL
 GROUP BY worker_person_id
), counter_orders AS (
 SELECT d.person_id, count(*) AS quantity FROM sales_order o
 JOIN counter_duty d ON o.created_at >= d.started_at AND (d.ended_at IS NULL OR o.created_at < d.ended_at)
 WHERE o.created_at >= $1::text::date AND o.created_at < ($2::text::date + 1)
 -- Đơn chuyển vào bàn đã đếm một lần lúc khách đặt; lượt mới không phải đơn thứ hai (ADR-192 điểm 8).
 AND NOT EXISTS (SELECT 1 FROM sales_order_seating s WHERE s.to_sales_order_id = o.id)
 GROUP BY d.person_id
), deliveries AS (
 SELECT b.person_id, count(*) AS quantity FROM bills b JOIN sales_order o ON o.id = b.sales_order_id
 WHERE o.is_door_delivery IS TRUE GROUP BY b.person_id
), cancellations AS (
 SELECT person_id, count(*) AS quantity FROM record_revision
 WHERE target_table_code = 'sales_order' AND after_image->>'status' = 'cancelled'
 AND before_image->>'status' <> 'cancelled' AND revised_at >= $1::text::date AND revised_at < ($2::text::date + 1)
 -- Đơn chuyển vào bàn ăn tiếp ở quán, không phải khách mất (ADR-192 điểm 8).
 AND NOT EXISTS (SELECT 1 FROM sales_order_seating s WHERE s.from_sales_order_id = target_row)
 GROUP BY person_id
), refunds AS (
 SELECT person_id, count(*) AS quantity FROM period_refunds GROUP BY person_id
), staff AS (
 SELECT p.id AS person_id, p.display_name, coalesce(w.work_days,0) > 0 AS worked,
 coalesce(w.work_days,0) AS work_days,
 coalesce(c.quantity,0) AS counter_orders, coalesce(d.quantity,0) AS deliveries,
 coalesce(x.quantity,0) AS cancellations, coalesce(r.quantity,0) AS refunds
 FROM person p LEFT JOIN work w ON w.person_id = p.id
 LEFT JOIN counter_orders c ON c.person_id = p.id LEFT JOIN deliveries d ON d.person_id = p.id
 LEFT JOIN cancellations x ON x.person_id = p.id LEFT JOIN refunds r ON r.person_id = p.id
 WHERE w.person_id IS NOT NULL OR c.quantity > 0 OR d.quantity > 0 OR x.quantity > 0 OR r.quantity > 0
)
SELECT jsonb_build_object(
 'revenue', (SELECT jsonb_build_object('table_session_vnd',table_session_vnd,
   'standalone_vnd',standalone_vnd,'refunds_vnd',refunds_vnd,
   'total_vnd',table_session_vnd + standalone_vnd - refunds_vnd) FROM revenue),
 'order_count', (SELECT count(*) FROM bills),
 'by_channel', (SELECT jsonb_agg(jsonb_build_object('group_code',group_code,'total_vnd',total_vnd,'order_count',order_count) ORDER BY position) FROM channels),
 'sold_components', coalesce((SELECT jsonb_agg(to_jsonb(s) ORDER BY quantity DESC, menu_component_id) FROM sold_components s),'[]'::jsonb),
 'best_sellers', jsonb_build_object(
   'items', coalesce((SELECT jsonb_agg(to_jsonb(i) ORDER BY quantity DESC, menu_item_id) FROM items i),'[]'::jsonb),
   'combos', coalesce((SELECT jsonb_agg(to_jsonb(c) ORDER BY quantity DESC, menu_combo_id) FROM combos c),'[]'::jsonb)),
 'staff', coalesce((SELECT jsonb_agg(to_jsonb(s) ORDER BY person_id) FROM staff s),'[]'::jsonb)
)::jsonb AS result;
