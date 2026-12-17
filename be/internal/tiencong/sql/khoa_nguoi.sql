-- name: KhoaNguoi :one
SELECT is_owner, pay_rhythm_code FROM person WHERE id = $1 FOR UPDATE;
