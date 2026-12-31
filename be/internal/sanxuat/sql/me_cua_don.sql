-- Đọc lại sau khi đã khoá đơn: từ lúc ấy không mẻ nào thêm hay bớt việc của đơn này nữa.
-- name: MeCuaDon :many
SELECT DISTINCT i.production_batch_id FROM production_batch_item i JOIN station_job j ON j.id = i.live_station_job_id
WHERE j.sales_order_id = $1 ORDER BY 1;
