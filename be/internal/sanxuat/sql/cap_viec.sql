-- Từng cặp việc cũ, việc mới của ChepViec, theo cùng cách khớp.
-- name: CapViec :many
SELECT j.id AS tu, n.id AS den, j.status
FROM station_job j
LEFT JOIN (SELECT l.id, row_number() OVER (ORDER BY l.id) AS so FROM order_line l WHERE l.sales_order_id = $1) c ON c.id = j.order_line_id
LEFT JOIN order_line_component cc ON cc.id = j.order_line_component_id
JOIN station_job n ON n.sales_order_id = $2 AND n.station_code = j.station_code AND n.position = j.position
LEFT JOIN (SELECT l.id, row_number() OVER (ORDER BY l.id) AS so FROM order_line l WHERE l.sales_order_id = $2) m ON m.id = n.order_line_id
LEFT JOIN order_line_component mc ON mc.id = n.order_line_component_id
WHERE j.sales_order_id = $1 AND j.status IN ('pending', 'made', 'served')
 AND m.so IS NOT DISTINCT FROM c.so AND mc.position IS NOT DISTINCT FROM cc.position
ORDER BY j.id;
