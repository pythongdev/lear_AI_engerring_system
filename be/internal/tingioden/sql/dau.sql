-- name: Dau :one
SELECT id FROM arrival_notice WHERE submission_code = $1;
