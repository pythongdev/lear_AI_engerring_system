-- name: NhipNguoi :one
SELECT id, display_name, pay_rhythm_code FROM person WHERE id = $1;
