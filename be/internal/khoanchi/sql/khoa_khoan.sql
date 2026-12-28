-- name: KhoaKhoan :one
SELECT e.paid_date::text AS paid_date, (c.paid_from_till AND NOT e.on_credit)::boolean AS leaves_till, c.paid_from_till AS category_from_till, e.on_credit, e.expense_category_id, COALESCE(e.bill_month::text, '')::text AS bill_month, e.spread_days
FROM expense e JOIN expense_category c ON c.id = e.expense_category_id
WHERE e.id = $1 AND e.deleted_at IS NULL FOR UPDATE OF e;
