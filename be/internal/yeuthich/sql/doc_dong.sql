-- name: DocDong :many
SELECT l.id, l.favourite_set_id, l.parent_line_id, l.menu_item_id, l.menu_combo_id, l.quantity,
  ARRAY(SELECT o.menu_option_id FROM customer_favourite_line_option o
        WHERE o.favourite_line_id = l.id ORDER BY o.menu_option_id)::bigint[] AS option_ids,
  COALESCE(i.name, c.name)::text AS item_name,
  ARRAY(SELECT m.name FROM customer_favourite_line_option o JOIN menu_option m ON m.id = o.menu_option_id
        WHERE o.favourite_line_id = l.id ORDER BY o.menu_option_id)::text[] AS option_names,
  (CASE WHEN i.image_code IS NOT NULL THEN '/menu-items/' || i.id || '/image'
        WHEN c.image_code IS NOT NULL THEN '/menu-combos/' || c.id || '/image' ELSE '' END)::text AS image_url
FROM customer_favourite_line l
LEFT JOIN menu_item i ON i.id = l.menu_item_id
LEFT JOIN menu_combo c ON c.id = l.menu_combo_id
WHERE l.customer_account_id = $1 AND l.removed_at IS NULL
  AND (l.favourite_set_id IS NULL OR EXISTS (
    SELECT 1 FROM customer_favourite_set s
    WHERE s.id = l.favourite_set_id AND s.customer_account_id = l.customer_account_id AND s.removed_at IS NULL))
ORDER BY l.id;
