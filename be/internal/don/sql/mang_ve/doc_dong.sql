-- name: MangVeDocDong :one
SELECT l.is_takeaway, EXISTS (
  SELECT 1 FROM station_job j JOIN order_line x ON x.id = j.order_line_id
  WHERE (x.id = l.id OR x.parent_order_line_id = l.id) AND j.status IN ('pending', 'made'))::boolean AS con_chua_ra
FROM order_line l WHERE l.id = $1;
