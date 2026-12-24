-- name: GoogleIdentity :one
SELECT id, customer_account_id, google_sub_code FROM customer_google_identity
WHERE customer_account_id=$1;
