-- VH-24: tên lựa chọn đã chụp (order_line_option — cùng nguồn với items[].options) của từng việc đã đem ra trong ngày bán.
-- Câu bảng (bang_van_hanh.sql) không đổi vì T-347 so từng byte; Go ghép vào serve_history theo mốc, người, bàn, trạm,
-- thành phần và tập mã tuỳ chọn của dòng đơn (khớp filling_option_ids của mục). Không dựng lại khoá gom (I-019).
-- name: LuaChonLichSu :many
SELECT DISTINCT r.created_at AS served_at, r.person_id, o.dining_table_id, j.station_code, c.menu_component_id,
       ARRAY(SELECT DISTINCT y.menu_option_id FROM order_line_option y
             WHERE y.order_line_id = j.order_line_id ORDER BY y.menu_option_id)::bigint[] AS option_ids,
       x.option_group_name, x.option_name
FROM record_revision r
JOIN station_job j ON j.id = r.target_row
JOIN sales_order o ON o.id = j.sales_order_id
LEFT JOIN order_line_component c ON c.id = j.order_line_component_id
JOIN order_line_option x ON x.order_line_id = j.order_line_id
WHERE r.target_table_code = 'station_job'
  AND r.before_image->>'status' = 'made' AND r.after_image->>'status' = 'served'
  AND r.created_at >= $1::text::date AND r.created_at < ($1::text::date + 1)
ORDER BY x.option_group_name, x.option_name;
