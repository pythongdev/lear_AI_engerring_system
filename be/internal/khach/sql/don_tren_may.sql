-- name: DonTrenMay :many
SELECT submission_code, created_at
FROM sales_order
WHERE submission_code = ANY($1::text[])
  AND channel_code IN ('delivery', 'pickup')
ORDER BY id DESC;
