-- name: HaMacDinh :exec
UPDATE customer_delivery_address SET is_default=false WHERE customer_account_id=$1 AND is_default AND removed_at IS NULL;
