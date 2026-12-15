-- name: GhiGmailCho :exec
UPDATE customer_account SET pending_email=$2 WHERE id=$1;
