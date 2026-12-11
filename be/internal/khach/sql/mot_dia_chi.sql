-- name: MotDiaChi :one
SELECT id,label,recipient_name,recipient_phone,address,is_default,created_at FROM customer_delivery_address WHERE id=$1 AND customer_account_id=$2 AND removed_at IS NULL;
