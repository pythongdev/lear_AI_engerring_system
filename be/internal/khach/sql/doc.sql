-- name: Doc :one
SELECT id, phone, email, pending_email, display_name, created_at, deleted_at FROM customer_account WHERE id=$1 FOR UPDATE;
