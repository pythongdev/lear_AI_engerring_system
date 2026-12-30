-- name: XepDanhMuc :exec
WITH moi AS (
 SELECT id, row_number() OVER (ORDER BY ord) AS n FROM unnest($1::bigint[]) WITH ORDINALITY AS u(id, ord)
), cho AS (
 SELECT display_order, row_number() OVER (ORDER BY display_order) AS n FROM menu_category WHERE id = ANY($1::bigint[])
)
UPDATE menu_category SET display_order = cho.display_order
FROM moi JOIN cho USING (n) WHERE menu_category.id = moi.id AND menu_category.display_order <> cho.display_order;
