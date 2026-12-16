-- name: ConHien :one
SELECT body FROM quick_reminder WHERE id = $1 AND hidden_at IS NULL FOR SHARE;
