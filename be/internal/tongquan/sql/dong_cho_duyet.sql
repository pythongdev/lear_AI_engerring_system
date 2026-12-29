-- ADR-148 điểm 4 · ADR-153 điểm 1 (QR-02): mỗi đơn chưa huỷ của phiên là một lượt, theo created_at rồi id đơn. Dòng gốc là
-- ảnh PriceLine đã chụp, không tính lại giá; pending_lines của cửa theo dõi = nối dòng các lượt chưa duyệt. VDB-07: đọc một lần cho mọi
-- phiên chưa đóng, bảng quán và điện thoại khách cùng lấy ở đây; takeaway là cờ mang về của từng dòng gốc, cùng thứ tự với lines.
-- name: LuotCacPhien :many
WITH don AS MATERIALIZED (
 SELECT o.id, o.table_session_id, o.created_at, (o.id_if_approved IS NOT NULL)::boolean AS approved,
   EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status = 'pending')::boolean AS has_pending_job
 FROM sales_order o JOIN table_session s ON s.id = o.table_session_id
 WHERE s.status <> 'closed' AND o.status <> 'cancelled'
), anh AS MATERIALIZED (
 SELECT l.id, l.sales_order_id, l.parent_order_line_id, l.menu_combo_id, l.is_takeaway, l.line_total_vnd,
   jsonb_strip_nulls(jsonb_build_object(
     'menu_item_id', l.menu_item_id, 'menu_combo_id', l.menu_combo_id,
     'item_name', l.item_name, 'quantity', l.quantity,
     'unit_price_vnd', l.unit_price_vnd, 'line_total_vnd', l.line_total_vnd,
     'components', coalesce((SELECT jsonb_agg(to_jsonb(c) - 'position' ORDER BY c.position) FROM (
       SELECT menu_component_id, component_name, quantity, takes_filling, base_price_vnd, position
       FROM order_line_component WHERE order_line_id = l.id
     ) c), '[]'::jsonb),
     'options', coalesce((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.menu_option_id) FROM (
       SELECT menu_option_id, option_group_name, option_name, surcharge_vnd
       FROM order_line_option WHERE order_line_id = l.id
     ) p), '[]'::jsonb)
   )) AS body
 FROM order_line l JOIN don d ON d.id = l.sales_order_id
)
SELECT d.id AS sales_order_id, d.table_session_id::bigint AS table_session_id, d.created_at, d.approved, d.has_pending_job,
 u.marked_at AS urgent_since,
 coalesce((SELECT jsonb_agg(
   a.body || CASE WHEN a.menu_combo_id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object(
     'portions', coalesce((SELECT jsonb_agg(k.body ORDER BY k.id) FROM anh k WHERE k.parent_order_line_id = a.id), '[]'::jsonb)
   ) END ORDER BY a.id)
   FROM anh a WHERE a.sales_order_id = d.id AND a.parent_order_line_id IS NULL), '[]'::jsonb)::jsonb AS lines,
 coalesce((SELECT jsonb_agg(a.is_takeaway ORDER BY a.id)
   FROM anh a WHERE a.sales_order_id = d.id AND a.parent_order_line_id IS NULL), '[]'::jsonb)::jsonb AS takeaway,
 -- Cùng cách cộng lines_total_vnd của bang_van_hanh.sql: mọi dòng của đơn, kể cả dòng suất.
 coalesce((SELECT sum(a.line_total_vnd) FROM anh a WHERE a.sales_order_id = d.id), 0)::bigint AS total_vnd
FROM don d LEFT JOIN sales_order_urgency u ON u.sales_order_id = d.id AND u.cleared_at IS NULL
ORDER BY d.table_session_id, d.created_at, d.id;
