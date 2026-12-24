-- name: GanGoogle :exec
INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id)
VALUES ($1, $2, $3);
