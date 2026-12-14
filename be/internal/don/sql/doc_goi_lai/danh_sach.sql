-- Đọc mọi mục chưa gọi; partial index sales_order_callback_pending_idx phục vụ điều kiện này.
-- name: DocDanhSachGoiLai :many
SELECT callback.sales_order_id, sales_order.channel_code,
       callback.cancel_kind_code AS cancel_kind, callback.listed_at,
       sales_order.customer_phone, sales_order.customer_name, sales_order.customer_needed_at
  FROM sales_order_callback AS callback
  JOIN sales_order ON sales_order.id = callback.sales_order_id
 WHERE callback.called_at IS NULL
 ORDER BY callback.listed_at, callback.id;
