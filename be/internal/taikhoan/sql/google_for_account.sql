-- name: GoogleForAccount :one
SELECT customer_google_identity_id FROM account_google_identity WHERE account_id=$1;
