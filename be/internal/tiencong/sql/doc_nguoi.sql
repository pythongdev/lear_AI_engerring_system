-- name: DocNguoi :many
SELECT id, display_name, pay_rhythm_code
FROM person
WHERE NOT is_owner
ORDER BY display_name, id;
