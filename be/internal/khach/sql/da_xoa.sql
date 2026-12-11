-- name: DaXoa :many
SELECT a.id,a.display_name,a.deleted_phone,a.deleted_email,a.deleted_at FROM customer_account a
WHERE a.deleted_at IS NOT NULL AND NOT EXISTS (SELECT 1 FROM deleted_customer_ack k WHERE k.customer_account_id=a.id)
ORDER BY a.deleted_at DESC,a.id DESC LIMIT 50;
