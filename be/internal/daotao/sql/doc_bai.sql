-- name: DocBai :many
SELECT b.id, b.section_code, b.name, b.steps, b.pass_criteria, b.common_mistakes, b.youtube_code, b.version,
 b.person_id, p.display_name AS person_name, b.created_at,
 b.hidden_at, b.hidden_by_person_id, h.display_name AS hidden_by_name
FROM training_lesson b JOIN person p ON p.id = b.person_id
LEFT JOIN person h ON h.id = b.hidden_by_person_id
WHERE ($1::bigint = 0 OR b.id = $1) AND ($2::boolean OR b.hidden_at IS NULL)
ORDER BY array_position(ARRAY['chung', 'quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban', 'di_giao'], b.section_code), b.created_at, b.id;
