-- name: Sua :exec
UPDATE expense SET expense_category_id = $2, amount_vnd = $3, paid_date = $4::text::date, expense_item_id = $5, received_date = NULLIF($6::text, '')::date, bill_month = NULLIF($7::text, '')::date, spread_days = $8 WHERE id = $1;
