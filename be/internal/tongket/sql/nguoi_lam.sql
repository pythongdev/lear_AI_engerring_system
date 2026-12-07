-- ADR-149 điểm 9: mỗi ngày một dòng, kể cả chưa có số tối thiểu hay khai người làm.
-- name: DocNgayNguoiLam :many
SELECT d.sale_date::date::text AS sale_date, m.minimum_workers, w.worker_count AS declared_workers
FROM generate_series($1::text::date::timestamp, $2::text::date::timestamp, interval '1 day') AS d(sale_date)
LEFT JOIN daily_minimum m ON m.sale_date = d.sale_date::date
LEFT JOIN workers_present_declaration w ON w.id = (
  SELECT latest.id
  FROM workers_present_declaration latest
  WHERE latest.sale_date = d.sale_date::date
  ORDER BY latest.created_at DESC, latest.id DESC
  LIMIT 1
)
ORDER BY d.sale_date;
