-- name: CustomerGoogle :one
SELECT c.id AS customer_account_id, c.display_name, c.email, c.phone,
       g.id AS google_identity_id, link.account_id AS work_account_id
FROM customer_account c
JOIN customer_google_identity g ON g.customer_account_id=c.id
LEFT JOIN account_google_identity link ON link.customer_google_identity_id=g.id
WHERE c.id=$1
FOR UPDATE OF c;
