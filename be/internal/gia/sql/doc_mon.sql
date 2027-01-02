-- $1 là các món cần đọc: một món cho tính thử và cửa ghi đơn, mọi món của menu cho GET /menu (T-610). $2 là các lựa chọn cần tra.
-- MATERIALIZED để mỗi bảng tại mốc chỉ tính một lần, không tính lại cho từng món. OFFSET 0 giữ cột ban là một lần đổi dòng sang
-- jsonb; bỏ đi thì PostgreSQL chép biểu thức ấy vào từng cột và câu một món chậm gấp hai, ba lần (T-610).
-- name: DocMon :many
WITH vet AS MATERIALIZED (
 SELECT DISTINCT ON (r.target_table_code, r.target_row) r.target_table_code, r.target_row, r.before_image
 FROM record_revision r
 WHERE r.revised_at > COALESCE($3::timestamptz, now())
   AND r.target_table_code IN ('menu_item', 'menu_component', 'menu_item_component', 'option_group',
                               'menu_option', 'menu_item_option_group', 'option_group_prerequisite')
 ORDER BY r.target_table_code, r.target_row, r.revised_at, r.id
),
menu_item_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'name')::text AS name,
 (x.ban->>'discontinued_at')::timestamptz AS discontinued_at
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM menu_item goc
  LEFT JOIN vet v ON v.target_table_code = 'menu_item' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
),
menu_component_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'name')::text AS name,
 (x.ban->>'takes_filling')::boolean AS takes_filling,
 (x.ban->>'base_price_vnd')::bigint AS base_price_vnd
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM menu_component goc
  LEFT JOIN vet v ON v.target_table_code = 'menu_component' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
),
menu_item_component_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'menu_item_id')::bigint AS menu_item_id,
 (x.ban->>'menu_component_id')::bigint AS menu_component_id,
 (x.ban->>'quantity')::integer AS quantity,
 (x.ban->>'retired_at')::timestamptz AS retired_at
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM menu_item_component goc
  LEFT JOIN vet v ON v.target_table_code = 'menu_item_component' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
),
option_group_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'name')::text AS name
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM option_group goc
  LEFT JOIN vet v ON v.target_table_code = 'option_group' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
),
menu_option_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'option_group_id')::bigint AS option_group_id,
 (x.ban->>'name')::text AS name,
 (x.ban->>'surcharge_vnd')::bigint AS surcharge_vnd,
 (x.ban->>'is_default')::boolean AS is_default,
 -- T-210: đã ẩn TẠI MỐC tính (ảnh trước bước 34 không có khoá hidden_at ⇒ chưa ẩn).
 COALESCE((x.ban->>'hidden_at')::timestamptz <= COALESCE($3::timestamptz, now()), false) AS an
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM menu_option goc
  LEFT JOIN vet v ON v.target_table_code = 'menu_option' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
),
menu_item_option_group_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'menu_item_id')::bigint AS menu_item_id,
 (x.ban->>'option_group_id')::bigint AS option_group_id,
 (x.ban->>'retired_at')::timestamptz AS retired_at
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM menu_item_option_group goc
  LEFT JOIN vet v ON v.target_table_code = 'menu_item_option_group' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
),
option_group_prerequisite_tai_moc AS MATERIALIZED (
 SELECT (x.ban->>'id')::bigint AS id,
 (x.ban->>'option_group_id')::bigint AS option_group_id,
 (x.ban->>'menu_option_id')::bigint AS menu_option_id
 FROM (SELECT COALESCE(v.before_image, to_jsonb(goc)) AS ban FROM option_group_prerequisite goc
  LEFT JOIN vet v ON v.target_table_code = 'option_group_prerequisite' AND v.target_row = goc.id
  WHERE goc.created_at <= COALESCE($3::timestamptz, now()) OFFSET 0) x
)
SELECT m.id, m.name, COALESCE(m.discontinued_at <= COALESCE($3::timestamptz, now()), false)::boolean AS ngung,
 (SELECT COALESCE(jsonb_agg(jsonb_build_object(
   'menu_component_id', c.id, 'component_name', c.name, 'quantity', ic.quantity,
   'takes_filling', c.takes_filling, 'base_price_vnd', c.base_price_vnd) ORDER BY ic.id), '[]'::jsonb)
  FROM menu_item_component_tai_moc ic JOIN menu_component_tai_moc c ON c.id = ic.menu_component_id
  WHERE ic.menu_item_id = m.id AND (ic.retired_at IS NULL OR ic.retired_at > COALESCE($3::timestamptz, now())))::jsonb AS thanh_phan,
 (SELECT COALESCE(jsonb_agg(jsonb_build_object(
 'option_group_id', g.id, 'option_group_name', g.name,
 'prerequisite_option_ids', (SELECT COALESCE(jsonb_agg(p.menu_option_id ORDER BY p.menu_option_id), '[]'::jsonb)
   FROM option_group_prerequisite_tai_moc p WHERE p.option_group_id = g.id),
 'options', (SELECT COALESCE(jsonb_agg(jsonb_build_object(
   'menu_option_id', o.id, 'option_name', o.name, 'is_default', o.is_default) ORDER BY o.id), '[]'::jsonb)
   FROM menu_option_tai_moc o WHERE o.option_group_id = g.id AND NOT o.an)) ORDER BY g.id), '[]'::jsonb)
 FROM menu_item_option_group_tai_moc ig JOIN option_group_tai_moc g ON g.id = ig.option_group_id
 WHERE ig.menu_item_id = m.id AND (ig.retired_at IS NULL OR ig.retired_at > COALESCE($3::timestamptz, now())))::jsonb AS nhom,
 (SELECT COALESCE(jsonb_agg(jsonb_build_object(
   'menu_option_id', o.id, 'option_group_id', g.id, 'option_group_name', g.name,
   'option_name', o.name, 'surcharge_vnd', o.surcharge_vnd, 'hidden', o.an) ORDER BY o.id), '[]'::jsonb)
  FROM menu_option_tai_moc o JOIN option_group_tai_moc g ON g.id = o.option_group_id WHERE o.id = ANY($2::bigint[]))::jsonb AS lua_chon
 FROM menu_item_tai_moc m WHERE m.id = ANY($1::bigint[]);
