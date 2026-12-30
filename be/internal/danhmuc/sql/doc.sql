-- name: Doc :one
WITH categories AS (
 SELECT c.id, c.name, c.person_id, p.display_name AS person_name, c.created_at,
 c.hidden_at, c.hidden_by_person_id, c.display_order, h.display_name AS hidden_by_name
 FROM menu_category c JOIN person p ON p.id = c.person_id
 LEFT JOIN person h ON h.id = c.hidden_by_person_id
 WHERE ($1::bigint = 0 OR c.id = $1) AND ($2::boolean OR c.hidden_at IS NULL)
), items AS (
 SELECT m.id, m.name, m.image_code, m.discontinued_at IS NOT NULL AS discontinued, m.first_sold_at, c.id AS category_id, x.display_order,
 coalesce((SELECT jsonb_agg(jsonb_build_object(
 'menu_component_id', tp.id, 'component_name', tp.name, 'quantity', x.quantity,
 'base_price_vnd', tp.base_price_vnd, 'takes_filling', tp.takes_filling,
 'station_codes', (SELECT COALESCE(jsonb_agg(s.station_code ORDER BY s.id), '[]'::jsonb) FROM menu_component_station s WHERE s.menu_component_id = tp.id AND s.retired_at IS NULL)) ORDER BY tp.name, tp.id)
 FROM menu_item_component x JOIN menu_component tp ON tp.id = x.menu_component_id
 WHERE x.menu_item_id = m.id AND x.retired_at IS NULL), '[]'::jsonb) AS components
 FROM menu_item m LEFT JOIN menu_item_category x ON x.menu_item_id = m.id
 LEFT JOIN categories c ON c.id = x.menu_category_id
)
SELECT jsonb_build_object(
 'categories', coalesce((SELECT jsonb_agg(jsonb_build_object(
 'menu_category_id', c.id, 'name', c.name, 'person_id', c.person_id,
 'person_name', c.person_name, 'created_at', c.created_at, 'hidden_at', c.hidden_at,
 'hidden_by_person_id', c.hidden_by_person_id, 'hidden_by_name', c.hidden_by_name,
 'items', coalesce((SELECT jsonb_agg(jsonb_build_object('menu_item_id', m.id,
 'item_name', m.name, 'image_url', CASE WHEN m.image_code IS NULL THEN NULL ELSE '/menu-items/' || m.id || '/image' END,
 'discontinued', m.discontinued, 'first_sold_at', m.first_sold_at, 'components', m.components) ORDER BY m.display_order)
 FROM items m WHERE m.category_id = c.id), '[]'::jsonb)) ORDER BY c.display_order)
 FROM categories c), '[]'::jsonb),
 'uncategorized_items', coalesce((SELECT jsonb_agg(jsonb_build_object('menu_item_id', m.id,
 'item_name', m.name, 'image_url', CASE WHEN m.image_code IS NULL THEN NULL ELSE '/menu-items/' || m.id || '/image' END,
 'discontinued', m.discontinued, 'first_sold_at', m.first_sold_at, 'components', m.components) ORDER BY m.id)
 FROM items m WHERE m.category_id IS NULL), '[]'::jsonb))::jsonb AS result;
