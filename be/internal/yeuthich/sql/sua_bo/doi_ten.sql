-- PUT thay cả bộ: tên và mã ảnh cùng ghi (ADR-168 điểm 5–6).
-- name: DoiTen :exec
UPDATE customer_favourite_set SET name = $3, image_code = $4
WHERE id = $1 AND customer_account_id = $2 AND removed_at IS NULL;
