-- name: GhiSo :exec
UPDATE customer_account SET phone=$2 WHERE id=$1;
