-- name: SomNhat :one
SELECT id FROM customer_delivery_address WHERE customer_account_id=$1 AND removed_at IS NULL ORDER BY created_at,id LIMIT 1;
