-- N1: chỉ người đã báo nghỉ, chưa huỷ báo nghỉ.
-- name: BaoNghiCuaNgay :many
SELECT l.person_id, p.display_name FROM leave_notice l JOIN person p ON p.id = l.person_id
WHERE l.leave_date = $1::text::date AND l.cancelled_at IS NULL
ORDER BY l.person_id;
