-- ADR-182 điểm 5: loại có hoá đơn của tháng, và loại đang bật cờ dù tháng này chưa có hoá đơn.
-- name: DocTraThang :many
SELECT c.id, c.name,
  count(e.id) FILTER (WHERE e.bill_month = $1::text::date) AS this_count,
  COALESCE(sum(e.amount_vnd) FILTER (WHERE e.bill_month = $1::text::date), 0)::bigint AS this_vnd,
  count(e.id) FILTER (WHERE e.bill_month < $1::text::date) AS last_count,
  COALESCE(sum(e.amount_vnd) FILTER (WHERE e.bill_month < $1::text::date), 0)::bigint AS last_vnd
FROM expense_category c
LEFT JOIN expense e ON e.expense_category_id = c.id AND e.deleted_at IS NULL
  AND e.bill_month IN ($1::text::date, ($1::text::date - interval '1 month')::date)
WHERE c.deleted_at IS NULL
GROUP BY c.id, c.name, c.billed_monthly
HAVING c.billed_monthly OR count(e.id) FILTER (WHERE e.bill_month = $1::text::date) > 0
ORDER BY c.name;
