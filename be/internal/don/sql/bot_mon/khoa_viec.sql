-- Việc của dòng gốc và mọi suất con. moi_dong là số cái của thành phần ấy trên cả dòng lúc gọi.
-- name: BotMonKhoaViec :many
SELECT j.id, coalesce(l.parent_order_line_id, l.id)::bigint AS dong_goc, c.id AS thanh_phan, j.position, j.status,
 (l.quantity::bigint * c.quantity)::bigint AS moi_dong
FROM station_job j JOIN order_line l ON l.id = j.order_line_id JOIN order_line_component c ON c.id = j.order_line_component_id
WHERE (l.id = ANY($1::bigint[]) OR l.parent_order_line_id = ANY($1::bigint[])) AND j.status IN ('pending', 'made', 'served')
ORDER BY j.id FOR UPDATE OF j;
