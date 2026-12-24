-- name: Doc :many
SELECT a.id, a.worker_person_id, w.display_name AS worker_name, a.work_date, a.arrived_at, a.left_at,
 a.person_id, p.display_name AS person_name, a.created_at,
 a.cancelled_at, a.cancelled_by_person_id, c.display_name AS cancelled_by_name, a.cancel_note
FROM attendance_day a JOIN person w ON w.id = a.worker_person_id
JOIN person p ON p.id = a.person_id LEFT JOIN person c ON c.id = a.cancelled_by_person_id
WHERE ($1::bigint = 0 OR a.id = $1)
 AND ($2::bigint = 0 OR a.worker_person_id = $2)
 AND ($3::date IS NULL OR a.work_date >= $3)
 AND ($4::date IS NULL OR a.work_date <= $4)
ORDER BY a.work_date, a.id;
