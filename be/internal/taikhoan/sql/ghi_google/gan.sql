-- name: GanSub :exec
INSERT INTO account_google_identity (account_id, google_sub_code) VALUES ($1, $2);
