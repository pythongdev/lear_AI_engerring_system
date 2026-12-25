-- name: TaiKhoanCuaSub :one
SELECT account_id FROM account_google_identity WHERE google_sub_code=$1 AND released_at IS NULL;
