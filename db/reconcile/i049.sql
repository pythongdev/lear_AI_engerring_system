-- T-461 — I-049, ADR-159 điểm 1 · 2; mỗi tập phải rỗng.

-- @@ I-049/1 — đơn web vào cancelled sau khi danh sách gọi lại có dòng đầu tiên mà không có dòng gọi lại
SELECT o.id, o.channel_code, r.revised_at
FROM sales_order o
JOIN record_revision r
  ON r.target_table_code = 'sales_order' AND r.target_row = o.id
 AND r.after_image ->> 'status' = 'cancelled' AND r.before_image ->> 'status' <> 'cancelled'
WHERE o.channel_code IN ('delivery', 'pickup')
  AND r.revised_at >= (SELECT min(listed_at) FROM sales_order_callback)
  AND NOT EXISTS (SELECT 1 FROM sales_order_callback c WHERE c.sales_order_id = o.id)

-- @@ I-049/2 — dòng gọi lại trỏ đơn ngoài delivery · pickup hay đơn chưa ở cancelled
SELECT c.id, c.sales_order_id, o.channel_code, o.status
FROM sales_order_callback c
JOIN sales_order o ON o.id = c.sales_order_id
WHERE o.channel_code NOT IN ('delivery', 'pickup') OR o.status <> 'cancelled'
