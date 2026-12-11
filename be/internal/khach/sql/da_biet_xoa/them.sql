-- name: GhiDaBiet :exec
INSERT INTO deleted_customer_ack (customer_account_id,acknowledged_by_person_id)
SELECT a.id,$1::bigint FROM customer_account a WHERE a.id=ANY($2::bigint[]) AND a.deleted_at IS NOT NULL
AND NOT EXISTS (SELECT 1 FROM deleted_customer_ack k WHERE k.customer_account_id=a.id);
