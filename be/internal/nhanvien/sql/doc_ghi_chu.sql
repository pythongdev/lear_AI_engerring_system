-- name: DocGhiChu :many
SELECT n.id, n.worker_person_id, n.body, n.person_id, p.display_name AS person_name, n.created_at,
 n.hidden_at, n.hidden_by_person_id, h.display_name AS hidden_by_name
FROM staff_note n JOIN person p ON p.id = n.person_id
LEFT JOIN person h ON h.id = n.hidden_by_person_id
WHERE ($1::bigint = 0 OR n.id = $1) AND ($2::bigint = 0 OR n.worker_person_id = $2)
 AND ($3::boolean OR n.hidden_at IS NULL)
ORDER BY n.created_at DESC, n.id DESC;
