-- name: NhomCuaMon :many
SELECT option_group_id FROM menu_item_option_group WHERE menu_item_id = $1 ORDER BY id;
