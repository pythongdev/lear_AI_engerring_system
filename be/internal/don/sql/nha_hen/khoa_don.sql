-- name: NhaHenKhoaDon :many
SELECT id, status FROM sales_order
WHERE channel_code IN ('phone_preorder', 'pickup', 'delivery') AND status = 'confirmed'
  AND customer_needed_at <= $1
ORDER BY customer_needed_at, id
FOR UPDATE SKIP LOCKED;
