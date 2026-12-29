-- name: ThemLoai :one
INSERT INTO expense_category (name, paid_from_till, tracks_supply, billed_monthly) VALUES ($1, $2, $3, $4)
RETURNING id, name, paid_from_till, tracks_supply, billed_monthly, owner_wage;
