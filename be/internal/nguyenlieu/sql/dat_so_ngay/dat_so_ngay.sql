-- name: DatSoNgay :exec
UPDATE supply_item SET target_days = $2 WHERE id = $1;
