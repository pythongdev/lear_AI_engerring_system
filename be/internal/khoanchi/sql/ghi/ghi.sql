-- name: Ghi :one
INSERT INTO expense (expense_category_id, amount_vnd, paid_date, expense_item_id, received_date, bill_month, spread_days, supplier_id, document_no, on_credit)
VALUES ($1, $2, $3::text::date, $4, NULLIF($5::text, '')::date, NULLIF($6::text, '')::date, $7, $8, $9, $10) RETURNING id;
