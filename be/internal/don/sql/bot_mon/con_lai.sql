-- name: BotMonConLai :one
SELECT EXISTS (SELECT 1 FROM order_line_remaining l WHERE l.sales_order_id = $1)::boolean AS con_suat,
 EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = $1 AND j.status IN ('pending', 'made'))::boolean AS con_viec;
