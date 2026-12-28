-- paid_from_till là tiền rời két của ngày ấy: khoản mua nợ thì không (TKY-19).
-- name: Doc :many
SELECT e.id, e.expense_category_id, c.name AS category_name, (c.paid_from_till AND NOT e.on_credit)::boolean AS paid_from_till, e.amount_vnd, e.paid_date::text AS paid_date, e.person_id, p.display_name AS person_name, e.created_at, e.expense_item_id, i.name AS item_name, COALESCE(e.received_date::text, '')::text AS received_date, COALESCE(e.bill_month::text, '')::text AS bill_month, e.spread_days, e.supplier_id, s.name AS supplier_name, e.document_no, e.on_credit
FROM expense e JOIN expense_category c ON c.id = e.expense_category_id JOIN person p ON p.id = e.person_id LEFT JOIN expense_item i ON i.id = e.expense_item_id LEFT JOIN supplier s ON s.id = e.supplier_id
WHERE e.deleted_at IS NULL AND e.paid_date >= $1::text::date AND e.paid_date <= $2::text::date
  AND ($3::bigint = 0 OR e.expense_category_id = $3::bigint)
  AND (NOT $4::boolean OR (c.paid_from_till AND NOT e.on_credit) = $5::boolean)
  AND ($6::bigint = 0 OR e.expense_item_id = $6::bigint)
ORDER BY e.paid_date, e.id;
