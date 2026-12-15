-- name: NhaGoogle :exec
UPDATE customer_google_identity SET released_at=now() WHERE customer_account_id=$1 AND released_at IS NULL;
