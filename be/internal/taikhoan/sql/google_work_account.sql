-- name: GoogleWorkAccount :one
SELECT link.account_id
FROM account_google_identity link
JOIN customer_google_identity g ON g.id=link.customer_google_identity_id
WHERE g.google_sub_code=$1;
