-- name: SubCuaTaiKhoan :one
SELECT google_sub_code FROM account_google_identity WHERE account_id=$1 AND released_at IS NULL;
