-- name: BotMonKhoaNuocCham :many
SELECT id, status FROM station_job
WHERE sales_order_id = $1 AND order_line_id IS NULL AND status IN ('pending', 'made', 'served') ORDER BY id FOR UPDATE;
