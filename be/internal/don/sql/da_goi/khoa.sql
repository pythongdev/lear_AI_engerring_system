-- Khóa dòng gọi lại trước khi quyết định có cập nhật hay trả lại lần gọi đầu.
-- name: DaGoiKhoa :one
SELECT id, sales_order_id, cancel_kind_code AS cancel_kind, listed_at,
       called_at, called_by_person_id, call_outcome_code AS call_outcome
  FROM sales_order_callback
 WHERE sales_order_id = $1
 FOR UPDATE;
