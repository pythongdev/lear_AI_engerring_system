-- name: Dong :one
SELECT w.id, w.worker_person_id, p.display_name AS worker_name, w.period_kind_code,
  w.period_date, w.amount_vnd, w.created_by_person_id, w.created_at, w.voided_at
FROM wage_entry w
JOIN person p ON p.id = w.worker_person_id
WHERE w.id = $1;
