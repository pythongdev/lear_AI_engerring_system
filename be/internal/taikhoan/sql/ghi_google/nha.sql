-- name: NhaSub :exec
UPDATE account_google_identity SET released_at=greatest(now(), created_at) WHERE account_id=$1 AND released_at IS NULL;
