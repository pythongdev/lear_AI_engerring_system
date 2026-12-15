-- name: DoiTen :exec
UPDATE customer_account SET display_name=$2 WHERE id=$1;
