-- Combo cần xem lại giá (SMN-15, ADR-190 điểm 9): so giá trị hôm nay với giá trị lúc chủ quán quyết giá combo ấy lần cuối, đọc
-- qua vết như doc_combo.sql. Không cất cờ, nên đổi rồi đổi về như cũ thì combo tự ra khỏi danh sách.
-- Mốc quyết giá: đổi giá, giữ giá cũ, hay bấm bắt đầu bán sau khi soát. Mốc quyết phụ thu: đặt mức, giữ giá cũ, bắt đầu bán.
-- dau là dấu của đúng những gì người bấm đang nhìn thấy: khác là đã có người đổi thêm hay quyết trước.
-- name: XemGia :many
WITH dang AS (
 SELECT c.id, c.name, c.price_vnd, c.price_review_started_at, c.first_sold_at,
 (SELECT max(d.created_at) FROM menu_combo_price_decision d WHERE d.menu_combo_id = c.id AND d.undone_menu_combo_price_decision_id IS NULL
   AND NOT EXISTS (SELECT 1 FROM menu_combo_price_decision u WHERE u.undone_menu_combo_price_decision_id = d.id)) AS giu
 FROM menu_combo c WHERE c.hidden_at IS NULL AND c.first_sold_at IS NOT NULL AND ($1::bigint = 0 OR c.id = $1)
),
vet AS MATERIALIZED (
 SELECT r.id, r.target_table_code AS bang, r.target_row AS dong, r.before_image AS truoc, r.after_image AS sau, r.revised_at AS luc
 FROM record_revision r
 WHERE r.target_table_code IN ('menu_combo', 'menu_component', 'menu_item_component', 'menu_option', 'menu_combo_item_option_surcharge')
   AND r.revised_at > (SELECT min(price_review_started_at) FROM dang)
),
moc AS (
 SELECT d.id, d.name, d.price_vnd,
 greatest(d.price_review_started_at, d.first_sold_at, d.giu, (SELECT max(v.luc) FROM vet v WHERE v.bang = 'menu_combo' AND v.dong = d.id
   AND v.truoc -> 'price_vnd' IS DISTINCT FROM v.sau -> 'price_vnd')) AS gia_luc,
 greatest(d.price_review_started_at, d.first_sold_at, d.giu, (SELECT max(greatest(s.created_at, v.luc)) FROM menu_combo_item x
   JOIN menu_combo_item_option_surcharge s ON s.menu_combo_item_id = x.id
   LEFT JOIN vet v ON v.bang = 'menu_combo_item_option_surcharge' AND v.dong = s.id WHERE x.menu_combo_id = d.id)) AS muc_luc,
 (SELECT max(v.luc) FROM vet v WHERE v.bang = 'menu_combo' AND v.dong = d.id AND v.truoc ->> 'hidden_at' IS NOT NULL
   AND v.sau ->> 'hidden_at' IS NULL AND v.truoc ->> 'first_sold_at' IS NOT NULL) AS hien_luc
 FROM dang d
),
mon AS (
 -- Món xếp vào combo sau lần quyết giá thì chỉ so từ lúc vào: trước đó combo chưa có nó.
 SELECT m.id AS combo, greatest(m.gia_luc, x.created_at) AS gia_luc, m.muc_luc, x.id AS mon_combo, i.id AS mon, i.name AS ten
 FROM moc m JOIN menu_combo_item x ON x.menu_combo_id = m.id AND x.retired_at IS NULL JOIN menu_item i ON i.id = x.menu_item_id
),
ly_do AS (
 SELECT m.id AS combo, 0 AS loai, 0::bigint AS a, 0::bigint AS b, jsonb_build_object('kind', 'unhidden', 'changed_at', m.hien_luc) AS chi_tiet
 FROM moc m WHERE m.hien_luc > m.gia_luc
 UNION ALL
 SELECT p.combo, 1, p.id, 0, jsonb_build_object('kind', 'component_price', 'name', p.name, 'from_vnd', cu.gia, 'to_vnd', p.base_price_vnd,
   'changed_at', cu.luc)
 FROM (SELECT m.combo, min(greatest(m.gia_luc, (SELECT min(k.created_at) FROM menu_item_component k
   WHERE k.menu_item_id = l.menu_item_id AND k.menu_component_id = l.menu_component_id))) AS gia_luc, c.id, c.name, c.base_price_vnd FROM mon m
   JOIN menu_item_component l ON l.menu_item_id = m.mon AND l.retired_at IS NULL JOIN menu_component c ON c.id = l.menu_component_id
   GROUP BY m.combo, c.id, c.name, c.base_price_vnd) p
 CROSS JOIN LATERAL (SELECT (array_agg((v.truoc ->> 'base_price_vnd')::bigint ORDER BY v.luc, v.id))[1] AS gia, max(v.luc) AS luc
   FROM vet v WHERE v.bang = 'menu_component' AND v.dong = p.id AND v.luc > p.gia_luc) cu
 WHERE cu.gia <> p.base_price_vnd
 UNION ALL
 SELECT m.combo, 2, m.mon, t.tp, jsonb_build_object('kind', 'component_quantity', 'name', c.name, 'item_name', m.ten,
   'from_quantity', t.cu, 'to_quantity', t.nay, 'changed_at', t.luc)
 FROM mon m CROSS JOIN LATERAL (SELECT l.menu_component_id AS tp, coalesce(sum(l.quantity) FILTER (WHERE l.retired_at IS NULL), 0) AS nay,
   coalesce(sum(coalesce(d.so, l.quantity)) FILTER (WHERE l.created_at <= m.gia_luc AND (l.retired_at IS NULL OR l.retired_at > m.gia_luc)), 0) AS cu,
   max(greatest(d.luc, l.created_at)) AS luc
   FROM menu_item_component l LEFT JOIN LATERAL (SELECT (array_agg((v.truoc ->> 'quantity')::integer ORDER BY v.luc, v.id))[1] AS so, max(v.luc) AS luc
     FROM vet v WHERE v.bang = 'menu_item_component' AND v.dong = l.id AND v.luc > m.gia_luc) d ON true
   WHERE l.menu_item_id = m.mon GROUP BY l.menu_component_id) t JOIN menu_component c ON c.id = t.tp
 WHERE t.cu <> t.nay
 UNION ALL
 SELECT p.combo, 3, p.id, 0, jsonb_build_object('kind', 'option_surcharge', 'name', p.name, 'from_vnd', cu.gia, 'to_vnd', p.surcharge_vnd,
   'changed_at', cu.luc)
 FROM (SELECT DISTINCT m.combo, m.muc_luc, o.id, o.name, o.surcharge_vnd FROM mon m
   JOIN menu_combo_item_option_surcharge s ON s.menu_combo_item_id = m.mon_combo
   JOIN menu_option o ON o.id = s.menu_option_id AND o.hidden_at IS NULL
   JOIN menu_item_option_group g ON g.menu_item_id = m.mon AND g.option_group_id = o.option_group_id AND g.retired_at IS NULL) p
 CROSS JOIN LATERAL (SELECT (array_agg((v.truoc ->> 'surcharge_vnd')::bigint ORDER BY v.luc, v.id))[1] AS gia, max(v.luc) AS luc
   FROM vet v WHERE v.bang = 'menu_option' AND v.dong = p.id AND v.luc > p.muc_luc) cu
 WHERE cu.gia <> p.surcharge_vnd
)
SELECT m.id, m.name, m.price_vnd, jsonb_agg(l.chi_tiet ORDER BY l.loai, l.a, l.b)::jsonb AS ly_do,
 md5(m.price_vnd::text || m.gia_luc::text || m.muc_luc::text || jsonb_agg(l.chi_tiet ORDER BY l.loai, l.a, l.b)::text)::text AS dau
FROM moc m JOIN ly_do l ON l.combo = m.id
GROUP BY m.id, m.name, m.price_vnd, m.gia_luc, m.muc_luc ORDER BY m.name, m.id;
