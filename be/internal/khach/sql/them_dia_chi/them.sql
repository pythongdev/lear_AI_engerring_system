-- name: ThemDiaChi :one
INSERT INTO customer_delivery_address (customer_account_id,label,recipient_name,recipient_phone,address,is_default)
VALUES ($1,$2,$3,$4,$5,
  NOT EXISTS (SELECT 1 FROM customer_delivery_address d WHERE d.customer_account_id=$1 AND d.removed_at IS NULL))
RETURNING id,label,recipient_name,recipient_phone,address,is_default,created_at;
