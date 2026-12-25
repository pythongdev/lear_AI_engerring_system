-- name: TrangThaiTaiKhoan :one
SELECT status FROM account WHERE id=$1;
