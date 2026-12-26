-- Ngày có người đi làm trong khoảng: ngày nghỉ không bị trừ nguyên liệu đoán (ADR-182 điểm 8).
-- name: DocNgayCoLam :many
SELECT DISTINCT work_date::text AS work_date FROM attendance_day
WHERE cancelled_at IS NULL AND work_date BETWEEN $1::text::date AND $2::text::date;
