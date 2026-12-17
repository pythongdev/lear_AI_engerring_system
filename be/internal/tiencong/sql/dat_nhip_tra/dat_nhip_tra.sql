-- name: DatNhipTra :exec
UPDATE person SET pay_rhythm_code = $2 WHERE id = $1;
