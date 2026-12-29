-- Bảy ngày từ Chủ nhật $1 của mỗi người có ô công hay số đã điền trong tuần: mỗi người đúng bảy dòng, theo ngày (ADR-182 điểm 9).
-- Số 0 là chưa có: tiền của sổ luôn lớn hơn 0 (I-051, I-053).
-- name: CongTuan :many
SELECT p.id AS worker_person_id, p.display_name AS worker_name, a.id AS attendance_day_id,
  a.arrived_at, a.left_at, t.arrive_at, t.leave_at,
  COALESCE((SELECT r.amount_vnd FROM hourly_rate r
    WHERE r.worker_person_id = p.id AND r.voided_at IS NULL AND r.effective_date <= $1::date + n
    ORDER BY r.effective_date DESC LIMIT 1), 0)::bigint AS muc,
  COALESCE((SELECT w.amount_vnd FROM wage_entry w WHERE w.worker_person_id = p.id AND w.voided_at IS NULL
    AND w.period_kind_code = 'ngay' AND w.period_date = $1::date + n), 0)::bigint AS so_ngay,
  COALESCE((SELECT w.amount_vnd FROM wage_entry w WHERE w.worker_person_id = p.id AND w.voided_at IS NULL
    AND w.period_kind_code = 'tuan' AND w.period_date = $1::date + 6), 0)::bigint AS so_tuan
FROM person p
CROSS JOIN generate_series(0, 6) AS n
LEFT JOIN attendance_day a ON a.worker_person_id = p.id AND a.work_date = $1::date + n AND a.cancelled_at IS NULL
LEFT JOIN arrival_notice t ON t.worker_person_id = p.id AND t.work_date = $1::date + n AND t.replaced_at IS NULL
WHERE NOT p.is_owner
  AND (EXISTS (SELECT 1 FROM attendance_day x WHERE x.worker_person_id = p.id AND x.cancelled_at IS NULL
         AND x.work_date BETWEEN $1::date AND $1::date + 6)
    OR EXISTS (SELECT 1 FROM wage_entry x WHERE x.worker_person_id = p.id AND x.voided_at IS NULL
         AND x.period_date BETWEEN $1::date AND $1::date + 6))
ORDER BY p.display_name, p.id, n;
