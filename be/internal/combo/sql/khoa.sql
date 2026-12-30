-- name: Khoa :one
SELECT hidden_at, (first_sold_at IS NULL)::boolean AS chua_ban FROM menu_combo WHERE id = $1 FOR UPDATE;
