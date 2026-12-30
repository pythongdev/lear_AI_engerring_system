-- name: XepCacMon :exec
WITH moi AS (
 SELECT x.id, x.menu_category_id, row_number() OVER (PARTITION BY x.menu_category_id ORDER BY u.ord) AS n
 FROM unnest($1::bigint[]) WITH ORDINALITY AS u(menu_item_id, ord) JOIN menu_item_category x USING (menu_item_id)
), cho AS (
 SELECT menu_category_id, display_order, row_number() OVER (PARTITION BY menu_category_id ORDER BY display_order) AS n
 FROM menu_item_category WHERE menu_item_id = ANY($1::bigint[])
)
UPDATE menu_item_category SET display_order = cho.display_order
FROM moi JOIN cho USING (menu_category_id, n) WHERE menu_item_category.id = moi.id AND menu_item_category.display_order <> cho.display_order;
