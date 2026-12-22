-- name: DinhDanh :one
SELECT id, phone, email, pending_email, display_name, created_at FROM customer_account WHERE phone=$1 OR email=$1 FOR UPDATE;
