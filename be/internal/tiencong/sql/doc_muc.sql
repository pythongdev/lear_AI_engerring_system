-- $1 = 0 đọc mọi mức chưa bỏ; khác 0 đọc đúng một dòng, kể cả đã bỏ.
-- name: DocMuc :many
SELECT r.id, r.worker_person_id, p.display_name AS worker_name, r.effective_date, r.amount_vnd,
  r.created_by_person_id, r.created_at, r.voided_at
FROM hourly_rate r
JOIN person p ON p.id = r.worker_person_id
WHERE CASE WHEN $1::bigint = 0 THEN r.voided_at IS NULL ELSE r.id = $1 END
ORDER BY p.display_name, p.id, r.effective_date DESC;
