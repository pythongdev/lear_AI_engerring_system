-- Dòng gốc và mọi suất con đổi trong một câu: khoá ngoại về dòng cha mang cả cột này.
-- name: MangVeDoi :exec
UPDATE order_line SET is_takeaway = $2 WHERE id = $1 OR parent_order_line_id = $1;
