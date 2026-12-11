-- name: SuaDiaChi :one
UPDATE customer_delivery_address SET label=$3,recipient_name=$4,recipient_phone=$5,address=$6 WHERE id=$1 AND customer_account_id=$2 AND removed_at IS NULL
RETURNING id,label,recipient_name,recipient_phone,address,is_default,created_at;
