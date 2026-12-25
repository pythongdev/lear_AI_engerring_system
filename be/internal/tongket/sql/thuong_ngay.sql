-- Thưởng phủ ngày $1; ngay_thu đếm từ 0 là ngày trả (ADR-182 điểm 6).
-- name: DocThuongNgay :many
SELECT b.id, p.display_name AS worker_name, b.amount_vnd, b.paid_date::text AS paid_date, b.spread_days,
  ($1::text::date - b.paid_date)::integer AS ngay_thu
FROM holiday_bonus b
JOIN person p ON p.id = b.worker_person_id
WHERE b.paid_date BETWEEN $1::text::date - 365 AND $1::text::date AND b.paid_date + b.spread_days > $1::text::date
ORDER BY b.id;
