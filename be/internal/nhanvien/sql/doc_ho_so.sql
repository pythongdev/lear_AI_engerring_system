-- name: DocHoSo :many
SELECT id, display_name, start_date
FROM person
WHERE is_owner = false
ORDER BY display_name, id;
