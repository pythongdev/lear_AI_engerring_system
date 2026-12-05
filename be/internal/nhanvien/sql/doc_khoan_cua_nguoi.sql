-- name: DocTamUng :many
SELECT id, amount_vnd, paid_date, approver_person_id
FROM staff_advance
WHERE worker_person_id = $1
  AND paid_date >= $2::date
  AND paid_date <= $3::date
ORDER BY paid_date, id;
