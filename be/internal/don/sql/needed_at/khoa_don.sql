-- name: NeededAtKhoaDon :one
SELECT o.status, o.channel_code,
       EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id) AS has_station_jobs
FROM sales_order o
WHERE o.id = $1
FOR UPDATE;
