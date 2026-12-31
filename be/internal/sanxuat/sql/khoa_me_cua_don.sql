-- Mẻ đang giữ thứ đã làm của đơn, khoá trước phiên và đơn như ở lùi mẻ và chuyển bánh (VDB-13).
-- name: KhoaMeCuaDon :many
SELECT b.id FROM production_batch b WHERE b.id IN (
 SELECT i.production_batch_id FROM production_batch_item i JOIN station_job j ON j.id = i.live_station_job_id
 WHERE j.sales_order_id = $1) ORDER BY b.id FOR UPDATE;
