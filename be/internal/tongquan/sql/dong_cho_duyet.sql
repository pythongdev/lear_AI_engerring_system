-- ADR-148 điểm 4 · ADR-153 điểm 1 (QR-02): mỗi đơn chưa huỷ của phiên là một lượt, theo created_at rồi id đơn. Dòng gốc là
-- ảnh PriceLine đã chụp, không tính lại giá; pending_lines của cửa theo dõi = nối dòng các lượt chưa duyệt. VDB-07: đọc một lần cho mọi
-- phiên chưa đóng, bảng quán và điện thoại khách cùng lấy ở đây; line_facts là thứ chỉ bảng quán thấy của từng dòng gốc, cùng thứ tự với lines.
-- VDB-12 (ADR-191): lines là phần còn lại sau khi bớt. unserved_quantity là số suất bớt được mà không chạm cái nào đã ra: số suất còn lại trừ số suất
-- lớn nhất, tính theo từng thành phần, có cái đã ra ở ít nhất một trạm. Dòng không có việc trạm coi là đã ra (ADR-125 điểm b), nên bằng 0.
-- unfinished_quantity là số suất còn ít nhất một cái chưa ra: số còn lại trừ số suất ra đủ, cùng phép đếm với tiền đã ra (ADR-125 điểm 1). Suất ra dở
-- vì thế không nằm trong unserved_quantity mà vẫn nằm ở đây.
-- uniform_portions sai khi dòng nhiều combo có một món mang hơn một kiểu chọn: không biết combo nào mang kiểu nào thì chỉ bớt được cả dòng (U-179).
-- name: LuotCacPhien :many
WITH don AS MATERIALIZED (
 SELECT o.id, o.table_session_id, o.created_at, (o.id_if_approved IS NOT NULL)::boolean AS approved,
   EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status = 'pending')::boolean AS has_pending_job
 FROM sales_order o JOIN table_session s ON s.id = o.table_session_id
 WHERE s.status <> 'closed' AND o.status <> 'cancelled'
), anh AS MATERIALIZED (
 SELECT l.id, l.sales_order_id, l.parent_order_line_id, l.menu_combo_id, l.menu_item_id, l.is_takeaway, l.quantity, l.line_total_vnd,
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
 FROM order_line_remaining l JOIN don d ON d.id = l.sales_order_id
)
SELECT d.id AS sales_order_id, d.table_session_id::bigint AS table_session_id, d.created_at, d.approved, d.has_pending_job,
 u.marked_at AS urgent_since,
 coalesce((SELECT jsonb_agg(
   a.body || CASE WHEN a.menu_combo_id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object(
     -- Tiền dòng combo gồm tiền các suất, như PriceLine của hợp đồng (T-595).
     'line_total_vnd', a.line_total_vnd + (SELECT coalesce(sum(k.line_total_vnd),0) FROM anh k WHERE k.parent_order_line_id = a.id),
     'portions', coalesce((SELECT jsonb_agg(k.body ORDER BY k.id) FROM anh k WHERE k.parent_order_line_id = a.id), '[]'::jsonb)
   ) END ORDER BY a.id)
   FROM anh a WHERE a.sales_order_id = d.id AND a.parent_order_line_id IS NULL), '[]'::jsonb)::jsonb AS lines,
 coalesce((SELECT jsonb_agg(jsonb_build_object('order_line_id', a.id, 'is_takeaway', a.is_takeaway,
     'unserved_quantity', greatest(a.quantity - coalesce(r.da_cham, CASE WHEN d.approved THEN a.quantity ELSE 0 END), 0),
     'unfinished_quantity', greatest(a.quantity - coalesce(r.da_du, CASE WHEN d.approved THEN a.quantity ELSE 0 END), 0),
     'uniform_portions', a.quantity = 1 OR NOT EXISTS (SELECT 1 FROM anh k WHERE k.parent_order_line_id = a.id GROUP BY k.menu_item_id HAVING count(*) > 1)) ORDER BY a.id)
   FROM anh a LEFT JOIN LATERAL (
     SELECT max(ceil(x.da_cham::numeric * a.quantity / (x.quantity * x.moi_suat)))::bigint AS da_cham,
       min(floor(x.da_du::numeric * a.quantity / (x.quantity * x.moi_suat)))::bigint AS da_du FROM (
       SELECT k.quantity, c.quantity AS moi_suat,
         count(*) FILTER (WHERE v.co_ra) AS da_cham, count(*) FILTER (WHERE v.ra_het) AS da_du
       FROM anh k JOIN order_line_component c ON c.order_line_id = k.id JOIN LATERAL (
         SELECT bool_or(j.status = 'served') AS co_ra, bool_and(j.status = 'served') AS ra_het
         FROM station_job j WHERE j.order_line_component_id = c.id AND j.status IN ('pending', 'made', 'served') GROUP BY j.position
       ) v ON true
       WHERE k.id = a.id OR k.parent_order_line_id = a.id
       GROUP BY k.id, k.quantity, c.id, c.quantity
     ) x
   ) r ON true
   WHERE a.sales_order_id = d.id AND a.parent_order_line_id IS NULL), '[]'::jsonb)::jsonb AS line_facts,
 -- Cùng cách cộng lines_total_vnd của bang_van_hanh.sql: mọi dòng của đơn, kể cả dòng suất.
 coalesce((SELECT sum(a.line_total_vnd) FROM anh a WHERE a.sales_order_id = d.id), 0)::bigint AS total_vnd
FROM don d LEFT JOIN sales_order_urgency u ON u.sales_order_id = d.id AND u.cleared_at IS NULL
ORDER BY d.table_session_id, d.created_at, d.id;
