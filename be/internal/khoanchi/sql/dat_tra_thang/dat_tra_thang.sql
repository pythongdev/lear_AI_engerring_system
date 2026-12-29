-- name: DatTraThang :one
UPDATE expense_category SET billed_monthly = $2 WHERE id = $1 AND deleted_at IS NULL RETURNING id, name, paid_from_till, tracks_supply, billed_monthly, owner_wage;
