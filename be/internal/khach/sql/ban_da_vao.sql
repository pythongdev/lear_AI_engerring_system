-- Bàn mà quầy đã chuyển đơn này vào; không dòng nào khi đơn không chuyển hay lượt ở bàn ấy đã huỷ (VDB-13, ADR-192 điểm 10). Không trả người bấm.
-- name: BanDaVao :one
SELECT b.label FROM sales_order_seating s JOIN sales_order o ON o.id = s.to_sales_order_id
JOIN dining_table b ON b.id = o.dining_table_id WHERE s.from_sales_order_id = $1 AND o.status <> 'cancelled';
