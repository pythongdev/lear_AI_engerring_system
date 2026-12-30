-- name: DocMonDaXep :many
SELECT menu_item_id, menu_category_id FROM menu_item_category WHERE menu_category_id = ANY($1::bigint[]);
