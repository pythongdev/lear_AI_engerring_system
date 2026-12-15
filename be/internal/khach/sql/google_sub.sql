-- name: GoogleSub :one
SELECT google_sub_code FROM customer_google_identity WHERE customer_account_id=$1 AND released_at IS NULL;
