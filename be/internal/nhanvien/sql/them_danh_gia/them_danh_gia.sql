-- name: ThemDanhGia :one
INSERT INTO staff_review (worker_person_id, period_code, period_start_date, rating_code, remark)
VALUES ($1, $2, $3, $4, $5) RETURNING id;
