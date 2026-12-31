-- Vật đã sang việc của lượt ở bàn mà chính đơn này được chuyển thành (ADR-192 điểm 5).
-- name: CoVetVaoBan :one
SELECT EXISTS (SELECT 1 FROM station_job_transfer t
 JOIN production_batch_item i ON i.id = t.production_batch_item_id
 JOIN station_job tu ON tu.id = t.from_station_job_id JOIN station_job den ON den.id = t.to_station_job_id
 JOIN sales_order_seating s ON s.from_sales_order_id = tu.sales_order_id AND s.to_sales_order_id = den.sales_order_id
 WHERE t.id = $1 AND t.from_station_job_id = $2 AND i.station_job_id = t.to_station_job_id AND NOT i.batch_rolled_back);
