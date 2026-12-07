-- name: DocSoNguyenLieuKy :many
SELECT i.id AS supply_item_id, i.name, i.target_days,
       trim_scale(t.purchased)::text AS purchased,
       trim_scale(t.used)::text AS used,
       price.unit_price_vnd
FROM supply_item i
CROSS JOIN LATERAL (
  SELECT COALESCE(sum(e.entered_measure) FILTER (WHERE e.kind_code = 'purchased'), 0)::numeric AS purchased,
         COALESCE(sum(e.entered_measure) FILTER (WHERE e.kind_code = 'used'), 0)::numeric AS used
  FROM supply_day_entry e
  WHERE e.supply_item_id = i.id AND e.entry_date BETWEEN $1::text::date AND $2::text::date
) t
LEFT JOIN LATERAL (
  SELECT round(sum(e.amount_vnd)::numeric / p.entered_measure)::numeric AS unit_price_vnd
  FROM supply_day_entry p
  JOIN expense_item linked ON linked.supply_item_id = p.supply_item_id
  JOIN expense e ON e.expense_item_id = linked.id AND e.received_date = p.entry_date
               AND e.deleted_at IS NULL
  WHERE p.supply_item_id = i.id AND p.kind_code = 'purchased' AND p.entered_measure > 0
  GROUP BY p.id, p.entry_date, p.entered_measure
  ORDER BY p.entry_date DESC LIMIT 1
) price ON true
WHERE i.deleted_at IS NULL
ORDER BY i.id;
