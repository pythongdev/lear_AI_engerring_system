-- Người không có để khoá ngoại attendance_day_worker_person_fkey từ chối lúc tick.
-- name: LaChuQuan :one
SELECT EXISTS (SELECT 1 FROM person WHERE id = $1 AND is_owner);
