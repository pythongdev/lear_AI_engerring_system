-- I-009 — docs/product/1-system-design/03-bao-ve-invariant.md §3, cột phải. Mỗi khối `-- @@` là
-- MỘT tập "phải rỗng"; 0 dòng là đạt. Ánh xạ tập ↔ câu: docs/product/2-db/09-doi-chieu-bat-bien.md.
-- Mốc khoá của một dòng là order_line.priced_at: lúc tạo lượt gọi, đặt lại khi người SỬA dòng
-- (U-026). Một lần sửa dòng đúng luật đổi giá/tên/món CÙNG với priced_at, và để lại vết (I-018).

-- @@ I-009/1 — dòng đơn có giá, tên món hoặc món đọc ra khác giá trị đã khoá mà không phải một lần sửa dòng
-- Vết cho thấy giá trị đã khoá của dòng đổi trong khi mốc khoá đứng yên: dòng bị ghi đè — kiểu đọc
-- lại theo menu hiện hành — chứ không phải người sửa dòng. Lần ghi đè vượt vết (từ bước 20 chỉ còn
-- đường vượt database, T-138) không câu nào thấy.
SELECT r.target_row AS dong, r.revised_at AS luc,
       r.before_image ->> 'unit_price_vnd' AS gia_truoc, r.after_image ->> 'unit_price_vnd' AS gia_sau,
       r.before_image ->> 'item_name' AS ten_truoc, r.after_image ->> 'item_name' AS ten_sau
FROM record_revision r
WHERE r.target_table_code = 'order_line'
  AND (   r.before_image -> 'unit_price_vnd' IS DISTINCT FROM r.after_image -> 'unit_price_vnd'
       OR r.before_image -> 'item_name'      IS DISTINCT FROM r.after_image -> 'item_name'
       OR r.before_image -> 'menu_item_id'   IS DISTINCT FROM r.after_image -> 'menu_item_id')
  AND r.before_image -> 'priced_at' IS NOT DISTINCT FROM r.after_image -> 'priced_at'

-- @@ I-009/2 — phiên bàn vắt qua một lần đổi giá mà chỉ mang một mức giá cho món đã đổi
-- Hai dòng cùng phiên, cùng món, cùng tập tuỳ chọn: giá có hiệu lực tại hai mốc khoá của chúng khác
-- nhau mà giá đã khoá lại bằng nhau. Hai mức giá trên một hoá đơn KHÔNG phải điều kiện lệch.
WITH d AS (
  SELECT l.id, o.table_session_id AS phien, l.menu_item_id, l.unit_price_vnd, l.priced_at,
         pg_temp.gia_dong_tai(l.id) AS gia_tai_moc,
         (SELECT coalesce(string_agg(x.menu_option_id::text, ',' ORDER BY x.menu_option_id), '')
          FROM order_line_option x WHERE x.order_line_id = l.id) AS tuy_chon
  FROM order_line l JOIN sales_order o ON o.id = l.sales_order_id
  -- Suất trong combo mang mức combo, không giá món lẻ (ADR-117): không so với dòng thường.
  WHERE o.table_session_id IS NOT NULL AND l.menu_combo_id IS NULL AND l.parent_order_line_id IS NULL)
SELECT a.phien, a.id AS dong_truoc, b.id AS dong_sau, a.unit_price_vnd AS gia_da_khoa,
       a.gia_tai_moc AS gia_luc_truoc, b.gia_tai_moc AS gia_luc_sau
FROM d a JOIN d b
  ON b.phien = a.phien AND b.menu_item_id = a.menu_item_id AND b.tuy_chon = a.tuy_chon
 AND b.priced_at > a.priced_at
WHERE a.gia_tai_moc <> b.gia_tai_moc AND a.unit_price_vnd = b.unit_price_vnd

-- @@ I-009/3 — lần sửa một dòng không để lại vết giá cũ / giá mới
-- Dòng đã sửa = mốc khoá của nó muộn hơn lúc dòng được tạo. Vết phải có một bản trước mang mốc cũ.
SELECT l.id AS dong, l.created_at AS luc_tao, l.priced_at AS moc_khoa
FROM order_line l
WHERE l.priced_at > l.created_at
  AND NOT EXISTS (SELECT 1 FROM record_revision r
                  WHERE r.target_table_code = 'order_line' AND r.target_row = l.id
                    AND r.before_image -> 'priced_at' IS DISTINCT FROM r.after_image -> 'priced_at'
                    AND r.before_image ? 'unit_price_vnd' AND r.after_image ? 'unit_price_vnd')

-- @@ I-009/4 — dòng đơn mà tại mốc khoá của nó món đã ngừng bán
SELECT l.id AS dong, l.item_name AS mon, l.priced_at AS moc_khoa, m.discontinued_at AS luc_ngung
FROM order_line l JOIN menu_item m ON m.id = l.menu_item_id
WHERE m.discontinued_at IS NOT NULL AND m.discontinued_at <= l.priced_at

-- @@ I-009/5 — lượt chuyển vào bàn mà món, số suất, giá, mốc khoá giá, thành phần hay lựa chọn khác lúc khách đặt
-- ADR-192 điểm 4: khách trả đúng số đã thấy lúc đặt. Dòng khớp theo thứ tự ghi; suất bớt sau khi vào bàn nằm ở order_line_cut, không đổi dòng.
WITH d AS (
  SELECT l.sales_order_id AS don, row_number() OVER (PARTITION BY l.sales_order_id ORDER BY l.id) AS so,
         jsonb_build_array(l.menu_item_id, l.menu_combo_id, l.item_name, l.quantity, l.unit_price_vnd, l.priced_at,
           (SELECT count(*) FROM order_line p WHERE p.sales_order_id = l.sales_order_id AND p.id <= l.parent_order_line_id),
           (SELECT jsonb_agg(jsonb_build_array(c.position, c.menu_component_id, c.component_name, c.quantity, c.takes_filling, c.base_price_vnd) ORDER BY c.position)
              FROM order_line_component c WHERE c.order_line_id = l.id),
           (SELECT jsonb_agg(jsonb_build_array(o.menu_option_id, o.option_group_name, o.option_name, o.surcharge_vnd) ORDER BY o.menu_option_id)
              FROM order_line_option o WHERE o.order_line_id = l.id)) AS anh
  FROM order_line l
  WHERE l.sales_order_id IN (SELECT from_sales_order_id FROM sales_order_seating UNION ALL SELECT to_sales_order_id FROM sales_order_seating))
SELECT s.from_sales_order_id AS don_cu, s.to_sales_order_id AS luot_moi, coalesce(a.so, b.so) AS dong_thu, a.anh AS luc_dat, b.anh AS o_ban
FROM sales_order_seating s
CROSS JOIN LATERAL generate_series(1, (SELECT count(*) FROM d WHERE d.don IN (s.from_sales_order_id, s.to_sales_order_id))) AS g(so)
LEFT JOIN d a ON a.don = s.from_sales_order_id AND a.so = g.so LEFT JOIN d b ON b.don = s.to_sales_order_id AND b.so = g.so
WHERE a.anh IS DISTINCT FROM b.anh
