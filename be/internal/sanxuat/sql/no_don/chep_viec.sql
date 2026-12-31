-- VDB-13, ADR-192 điểm 5: lượt ở bàn nhận đúng tập việc đơn đặt trước đã nổ ($1), không nổ lại theo trạm hôm nay, nên thứ đã làm luôn có chỗ về.
-- Hai đơn có cùng các dòng theo cùng thứ tự; dòng khớp theo thứ tự, thành phần khớp theo vị trí.
-- name: ChepViec :exec
INSERT INTO station_job (sales_order_id, order_line_id, order_line_component_id, station_code, line_quantity, component_quantity, position)
SELECT $2, m.id, mc.id, j.station_code, j.line_quantity, j.component_quantity, j.position
FROM station_job j
LEFT JOIN (SELECT l.id, row_number() OVER (ORDER BY l.id) AS so FROM order_line l WHERE l.sales_order_id = $1) c ON c.id = j.order_line_id
LEFT JOIN (SELECT l.id, row_number() OVER (ORDER BY l.id) AS so FROM order_line l WHERE l.sales_order_id = $2) m ON m.so = c.so
LEFT JOIN order_line_component cc ON cc.id = j.order_line_component_id
LEFT JOIN order_line_component mc ON mc.order_line_id = m.id AND mc.position = cc.position
WHERE j.sales_order_id = $1 AND j.status IN ('pending', 'made', 'served')
ORDER BY j.id;
