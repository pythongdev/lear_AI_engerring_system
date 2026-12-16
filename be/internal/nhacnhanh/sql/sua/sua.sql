-- name: Sua :execrows
UPDATE quick_reminder SET body = $2 WHERE id = $1 AND hidden_at IS NULL;
