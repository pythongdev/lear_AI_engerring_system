-- name: DiaChi :many
SELECT id,label,recipient_name,recipient_phone,address,is_default,created_at FROM customer_delivery_address WHERE customer_account_id=$1 AND removed_at IS NULL ORDER BY created_at,id;
