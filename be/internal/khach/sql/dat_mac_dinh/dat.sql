-- name: DatMacDinh :exec
UPDATE customer_delivery_address SET is_default=true WHERE id=$1 AND customer_account_id=$2 AND removed_at IS NULL;
