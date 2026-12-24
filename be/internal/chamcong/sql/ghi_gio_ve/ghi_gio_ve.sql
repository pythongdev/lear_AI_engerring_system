-- name: GhiGioVe :exec
UPDATE attendance_day SET left_at = $2 WHERE id = $1;
