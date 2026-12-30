-- ADR-124: ảnh phiên hiện tại và lịch sử đem ra trong ngày bán.
-- name: BangVanHanh :one
WITH viec_can AS MATERIALIZED (
 SELECT j.id FROM table_session s
 JOIN sales_order o ON o.table_session_id = s.id
 JOIN station_job j ON j.sales_order_id = o.id
 WHERE s.status <> 'closed' AND o.status <> 'cancelled'
 UNION
 SELECT r.target_row FROM record_revision r
 WHERE r.target_table_code = 'station_job'
   AND r.before_image->>'status' = 'made' AND r.after_image->>'status' = 'served'
   AND r.created_at >= $1::text::date AND r.created_at < ($1::text::date + 1)
), viec AS MATERIALIZED (
 -- khoá gom: đầu
 -- Định nghĩa DUY NHẤT của khoá gom (I-019 tầng 3, ADR-090 điểm 8): trạm + thành phần gốc đã chụp (null
 -- với nước chấm) + tập tuỳ chọn nhân đã chụp, sắp tăng, chỉ khi thành phần nhận nhân. Đoạn này nằm ở
 -- gom.sql và chon_da_lam.sql, giống từng byte; TestI019_KhoaGomMotDinhNghia đỏ khi hai bản lệch.
 SELECT j.id, j.sales_order_id, o.dining_table_id, j.station_code, j.status,
        o.status AS order_status, s.status AS session_status,
        c.menu_component_id, coalesce(c.component_name, 'nước chấm') AS component_name,
        CASE WHEN c.takes_filling THEN ARRAY(
          SELECT DISTINCT x.menu_option_id FROM order_line_option x
          WHERE x.order_line_id = j.order_line_id ORDER BY x.menu_option_id
        ) ELSE ARRAY[]::bigint[] END AS filling_option_ids
 FROM station_job j JOIN sales_order o ON o.id = j.sales_order_id
 LEFT JOIN table_session s ON s.id = o.table_session_id
 LEFT JOIN order_line_component c ON c.id = j.order_line_component_id
 -- khoá gom: cuối
 WHERE j.id IN (SELECT id FROM viec_can)
), phien_mo AS (
 SELECT id, status FROM table_session WHERE status <> 'closed'
), don_nguon AS (
 SELECT o.id FROM sales_order o JOIN phien_mo s ON s.id = o.table_session_id
 WHERE o.status <> 'cancelled'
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
, don_vi_ban AS (
 SELECT o.table_session_id, v.menu_component_id, v.filling_option_ids,
        min(v.component_name) AS component_name, min(j.order_line_id) AS order_line_id,
        bool_and(v.status = 'served') AS da_ra_het
 FROM viec v JOIN station_job j ON j.id = v.id
 JOIN sales_order o ON o.id = v.sales_order_id JOIN don_nguon n ON n.id = o.id
 -- Việc của suất đã bớt không còn là phần của bàn (ADR-191).
 WHERE v.status IN ('pending', 'made', 'served')
 GROUP BY o.table_session_id, v.menu_component_id, v.filling_option_ids,
          j.order_line_component_id, j.position,
          CASE WHEN j.order_line_component_id IS NULL THEN j.id END
), thu AS (
 SELECT table_session_id, menu_component_id, filling_option_ids,
        min(component_name) AS component_name,
        count(*) AS ordered, count(*) FILTER (WHERE da_ra_het) AS served,
        count(*) FILTER (WHERE NOT da_ra_het) AS missing,
        EXISTS (SELECT 1 FROM order_line_option x JOIN menu_option m ON m.id = x.menu_option_id
          WHERE x.order_line_id IN (SELECT u.order_line_id FROM don_vi_ban u
              WHERE u.table_session_id = d.table_session_id
                AND u.menu_component_id IS NOT DISTINCT FROM d.menu_component_id
                AND u.filling_option_ids = d.filling_option_ids)
            AND x.option_group_name = 'Lượng nhân' AND NOT m.is_default) AS extra_filling,
        coalesce((SELECT jsonb_agg(to_jsonb(opt) ORDER BY opt.option_group_name, opt.option_name)
          FROM (SELECT DISTINCT x.option_group_name, x.option_name
            FROM order_line_option x
            WHERE x.order_line_id IN (SELECT u.order_line_id FROM don_vi_ban u
                WHERE u.table_session_id = d.table_session_id
                  AND u.menu_component_id IS NOT DISTINCT FROM d.menu_component_id
                  AND u.filling_option_ids = d.filling_option_ids)) opt), '[]'::jsonb) AS options
 FROM don_vi_ban d GROUP BY table_session_id, menu_component_id, filling_option_ids
), phien AS (
 SELECT s.id AS table_session_id, s.status AS session_status,
   CASE WHEN EXISTS (SELECT 1 FROM don_vi_ban d WHERE d.table_session_id = s.id AND d.da_ra_het)
     THEN 'serving'
     WHEN EXISTS (SELECT 1 FROM sales_order o JOIN don_nguon n ON n.id = o.id WHERE o.table_session_id = s.id)
     THEN 'waiting' ELSE 'no_order' END AS service_group,
   coalesce((SELECT jsonb_agg(jsonb_build_object('dining_table_id', t.id, 'label', t.label) ORDER BY t.id)
     FROM table_session_member m JOIN dining_table t ON t.id = m.dining_table_id
     WHERE m.table_session_id = s.id), '[]'::jsonb) AS tables,
   coalesce((SELECT sum(d.amount_vnd) FROM da_ra d JOIN sales_order o ON o.id = d.sales_order_id
     WHERE o.table_session_id = s.id), 0) AS served_amount_vnd,
   coalesce((SELECT jsonb_agg(to_jsonb(t) - 'table_session_id' ORDER BY t.menu_component_id, t.filling_option_ids)
     FROM thu t WHERE t.table_session_id = s.id), '[]'::jsonb) AS items,
 -- T-313: khuôn lines của hàng chờ; đọc ảnh chụp các đơn đã duyệt, không tính lại giá.
 jsonb_strip_nulls((SELECT coalesce(jsonb_agg(jsonb_build_object(
  'menu_item_id',l.menu_item_id,'item_name',l.item_name,'quantity',l.quantity,
  -- Tiền dòng combo gồm tiền các suất, như PriceLine của hợp đồng và gia.Tinh (T-595); dòng món không có dòng con.
  'unit_price_vnd',l.unit_price_vnd,'line_total_vnd',l.line_total_vnd
   + (SELECT coalesce(sum(k.line_total_vnd),0) FROM order_line_remaining k WHERE k.parent_order_line_id = l.id),
  'components',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_component_id',c.menu_component_id,'component_name',c.component_name,'quantity',c.quantity,
   'takes_filling',c.takes_filling,'base_price_vnd',c.base_price_vnd) ORDER BY c.position),'[]'::jsonb)
   FROM order_line_component c WHERE c.order_line_id = l.id),
  'options',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_option_id',p.menu_option_id,'option_group_name',p.option_group_name,
   'option_name',p.option_name,'surcharge_vnd',p.surcharge_vnd) ORDER BY p.menu_option_id),'[]'::jsonb)
   FROM order_line_option p WHERE p.order_line_id = l.id),
  -- Dòng combo (ADR-117): suất con lồng dưới nó theo thứ tự ghi; dòng món không có portions.
  'menu_combo_id',l.menu_combo_id,
  'portions',CASE WHEN l.menu_combo_id IS NOT NULL THEN (SELECT coalesce(jsonb_agg(jsonb_build_object(
  'menu_item_id',k.menu_item_id,'item_name',k.item_name,'quantity',k.quantity,
  'unit_price_vnd',k.unit_price_vnd,'line_total_vnd',k.line_total_vnd,
  'components',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_component_id',c.menu_component_id,'component_name',c.component_name,'quantity',c.quantity,
   'takes_filling',c.takes_filling,'base_price_vnd',c.base_price_vnd) ORDER BY c.position),'[]'::jsonb)
   FROM order_line_component c WHERE c.order_line_id = k.id),
  'options',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_option_id',p.menu_option_id,'option_group_name',p.option_group_name,
   'option_name',p.option_name,'surcharge_vnd',p.surcharge_vnd) ORDER BY p.menu_option_id),'[]'::jsonb)
   FROM order_line_option p WHERE p.order_line_id = k.id)
  ) ORDER BY k.id),'[]'::jsonb) FROM order_line_remaining k WHERE k.parent_order_line_id = l.id) END
 ) ORDER BY l.sales_order_id, l.id),'[]'::jsonb) FROM order_line_remaining l
   JOIN sales_order o ON o.id = l.sales_order_id
   WHERE o.table_session_id = s.id AND o.id_if_approved IS NOT NULL
     AND o.status <> 'cancelled' AND l.parent_order_line_id IS NULL))::jsonb AS lines,
 -- T-313: tổng của lines tính ở backend (ADR-102 điểm 3), gồm cả dòng suất như total_vnd của hàng chờ.
 coalesce((SELECT sum(l.line_total_vnd) FROM order_line_remaining l JOIN sales_order o ON o.id = l.sales_order_id
   WHERE o.table_session_id = s.id AND o.id_if_approved IS NOT NULL AND o.status <> 'cancelled'), 0)::bigint AS lines_total_vnd
 FROM phien_mo s
), lich_su AS (
 SELECT r.created_at AS served_at, r.person_id, p.display_name AS person_name,
        v.dining_table_id, t.label AS table_label, v.station_code,
        v.menu_component_id, min(v.component_name) AS component_name,
        v.filling_option_ids, count(*) AS quantity
 FROM record_revision r JOIN viec v ON v.id = r.target_row
 JOIN dining_table t ON t.id = v.dining_table_id JOIN person p ON p.id = r.person_id
 WHERE r.target_table_code = 'station_job'
   AND r.before_image->>'status' = 'made' AND r.after_image->>'status' = 'served'
   AND r.created_at >= $1::text::date AND r.created_at < ($1::text::date + 1)
 GROUP BY r.created_at, r.person_id, p.display_name, v.dining_table_id, t.label,
          v.station_code, v.menu_component_id, v.filling_option_ids
)
SELECT jsonb_build_object('sale_date', $1::text, 'read_at', now(),
 'sessions', coalesce((SELECT jsonb_agg(to_jsonb(s) ORDER BY table_session_id) FROM phien s), '[]'::jsonb),
 'empty_tables', coalesce((SELECT jsonb_agg(jsonb_build_object('dining_table_id', t.id, 'label', t.label) ORDER BY t.id)
   FROM dining_table t WHERE NOT EXISTS (SELECT 1 FROM table_session_member m
     WHERE m.dining_table_id = t.id AND NOT m.session_closed)), '[]'::jsonb),
 'serve_history', coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY served_at DESC, dining_table_id,
   station_code, menu_component_id, filling_option_ids, person_id) FROM lich_su h), '[]'::jsonb)
)::jsonb AS result;
