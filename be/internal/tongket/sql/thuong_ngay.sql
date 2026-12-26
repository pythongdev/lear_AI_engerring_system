-- Thưởng phủ mỗi ngày của $1, mỗi ngày một dòng; ngay_thu đếm từ 0 là ngày trả (ADR-182 điểm 6).
-- name: DocThuongNgay :many
SELECT n.d::text AS sale_date, b.id, p.display_name AS worker_name, b.amount_vnd, b.paid_date::text AS paid_date, b.spread_days,
  (n.d - b.paid_date)::integer AS ngay_thu
FROM unnest($1::text[]::date[]) AS n(d)
JOIN holiday_bonus b ON b.paid_date BETWEEN n.d - 365 AND n.d AND b.paid_date + b.spread_days > n.d
JOIN person p ON p.id = b.worker_person_id
ORDER BY n.d, b.id;
