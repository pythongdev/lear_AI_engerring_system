-- name: GoogleCustomers :many
SELECT c.id AS customer_account_id, c.display_name, c.email,
       a.id AS work_account_id, a.role_code AS work_role_code
FROM customer_account c
JOIN customer_google_identity g ON g.customer_account_id=c.id
LEFT JOIN account_google_identity link ON link.customer_google_identity_id=g.id
LEFT JOIN account a ON a.id=link.account_id
WHERE c.email IS NOT NULL
ORDER BY c.display_name, c.id;
