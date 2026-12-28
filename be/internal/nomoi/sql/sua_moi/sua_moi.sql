-- name: SuaMoi :exec
UPDATE supplier SET name = $2 WHERE id = $1;
