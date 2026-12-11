-- name: KhoaDaXoa :many
SELECT id FROM customer_account WHERE id=ANY($1::bigint[]) AND deleted_at IS NOT NULL ORDER BY id FOR UPDATE;
