-- Sổ bài học, mới nhất trước. $1 là 0 thì mọi việc chưa ẩn; khác 0 thì đúng một việc, kể cả đã ẩn.
-- name: Doc :many
SELECT t.id, t.body, t.start_date::text AS start_date, t.metric_code, t.menu_item_id, t.menu_combo_id, coalesce(m.name, c.name, '')::text AS dish_name,
  t.fix_code, t.created_at
FROM improvement_trial t LEFT JOIN menu_item m ON m.id = t.menu_item_id LEFT JOIN menu_combo c ON c.id = t.menu_combo_id
WHERE CASE WHEN $1::bigint = 0 THEN t.hidden_at IS NULL ELSE t.id = $1::bigint END
ORDER BY t.id DESC;
