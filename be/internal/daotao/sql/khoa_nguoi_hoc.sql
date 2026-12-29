-- name: KhoaNguoiHoc :one
SELECT is_owner FROM person WHERE id = $1 FOR UPDATE;
