-- VDB-07 (ADR-188): số đã đặt và đã ra theo từng thứ của mỗi lượt đang mở. Lượt đã duyệt đếm từ việc trạm, cùng phép với CTE don_vi_ban và thu của
-- bang_van_hanh.sql nhưng gom theo đơn, nên cộng các lượt ra đúng items của phiên. Lượt chưa duyệt chưa có việc trạm: đếm từ ảnh chụp dòng đơn, cùng
-- phép với don_vi_cho của ../../nhandon/sql/hang_cho.sql. Đổi một chỗ thì đổi cả các chỗ kia: TestI019_LuotCuaBanCongRaDungPhien,
-- TestI019_DonChoMangSoCaiNhuBangPhucVu và TestI019_KhoaGomMotDinhNghia giữ.
-- name: MonTungLuot :many
WITH don AS MATERIALIZED (
 SELECT o.id, (o.id_if_approved IS NOT NULL) AS da_duyet
 FROM sales_order o JOIN table_session s ON s.id = o.table_session_id
 WHERE s.status <> 'closed' AND o.status <> 'cancelled'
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
 WHERE j.sales_order_id IN (SELECT id FROM don)
), don_vi AS (
 SELECT v.sales_order_id, v.menu_component_id, v.filling_option_ids, min(v.component_name) AS component_name,
        min(j.order_line_id) AS order_line_id, 1::bigint AS so_cai, bool_and(v.status = 'served') AS da_ra_het
 FROM viec v JOIN station_job j ON j.id = v.id
 WHERE v.status IN ('pending', 'made', 'served')
 GROUP BY v.sales_order_id, v.menu_component_id, v.filling_option_ids, j.order_line_component_id, j.position,
          CASE WHEN j.order_line_component_id IS NULL THEN j.id END
 UNION ALL
 SELECT l.sales_order_id, c.menu_component_id,
        CASE WHEN c.takes_filling THEN ARRAY(
          SELECT DISTINCT x.menu_option_id FROM order_line_option x
          WHERE x.order_line_id = l.id ORDER BY x.menu_option_id
        ) ELSE ARRAY[]::bigint[] END AS filling_option_ids,
        c.component_name, l.id, l.quantity::bigint * c.quantity, false
 FROM don d JOIN order_line l ON l.sales_order_id = d.id JOIN order_line_component c ON c.order_line_id = l.id
 WHERE NOT d.da_duyet AND EXISTS (SELECT 1 FROM menu_component_station s WHERE s.menu_component_id = c.menu_component_id)
 UNION ALL
 SELECT d.id, NULL, ARRAY[]::bigint[], 'nước chấm', NULL, 1, false FROM don d WHERE NOT d.da_duyet
), thu AS (
 SELECT u.sales_order_id, u.menu_component_id, u.filling_option_ids, min(u.component_name) AS component_name,
        sum(u.so_cai)::bigint AS ordered, coalesce(sum(u.so_cai) FILTER (WHERE u.da_ra_het), 0)::bigint AS served,
        coalesce(sum(u.so_cai) FILTER (WHERE NOT u.da_ra_het), 0)::bigint AS missing,
        EXISTS (SELECT 1 FROM order_line_option x JOIN menu_option m ON m.id = x.menu_option_id
          WHERE x.order_line_id = ANY (array_agg(DISTINCT u.order_line_id))
            AND x.option_group_name = 'Lượng nhân' AND NOT m.is_default) AS extra_filling,
        coalesce((SELECT jsonb_agg(to_jsonb(opt) ORDER BY opt.option_group_name, opt.option_name)
          FROM (SELECT DISTINCT x.option_group_name, x.option_name FROM order_line_option x
            WHERE x.order_line_id = ANY (array_agg(DISTINCT u.order_line_id))) opt), '[]'::jsonb) AS options
 FROM don_vi u GROUP BY u.sales_order_id, u.menu_component_id, u.filling_option_ids
)
SELECT t.sales_order_id::bigint AS sales_order_id,
 jsonb_agg(to_jsonb(t) - 'sales_order_id' ORDER BY t.menu_component_id, t.filling_option_ids)::jsonb AS items
FROM thu t GROUP BY t.sales_order_id;
