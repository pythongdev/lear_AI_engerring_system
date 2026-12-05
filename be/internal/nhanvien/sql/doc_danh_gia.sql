-- name: DocDanhGia :many
SELECT r.id, r.worker_person_id, r.period_code, r.period_start_date, r.rating_code, r.remark,
 r.person_id, p.display_name AS person_name, r.created_at,
 r.hidden_at, r.hidden_by_person_id, h.display_name AS hidden_by_name
FROM staff_review r JOIN person p ON p.id = r.person_id
LEFT JOIN person h ON h.id = r.hidden_by_person_id
WHERE ($1::bigint = 0 OR r.id = $1) AND ($2::bigint = 0 OR r.worker_person_id = $2)
 AND ($3::text = '' OR r.period_code = $3) AND ($4::boolean OR r.hidden_at IS NULL)
ORDER BY r.period_start_date DESC, r.id DESC;
