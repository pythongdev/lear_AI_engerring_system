-- Bốn mốc giờ, mức và số đã điền của từng người trong ngày $1 (ADR-182 điểm 1–4). Mức = dòng sống có ngày hiệu lực muộn
-- nhất không sau ngày ấy, 0 là chưa đặt. Số đã điền: dòng của đúng ngày trước, không có thì dòng tuần kết thúc thứ Bảy
-- trong bảy ngày kể từ ngày ấy (ADR-166 điểm 2).
-- name: CongNgay :many
SELECT p.id AS worker_person_id, p.display_name AS worker_name, a.id AS attendance_day_id,
  t.arrive_at, a.arrived_at, t.leave_at, a.left_at,
  COALESCE((SELECT r.amount_vnd FROM hourly_rate r
    WHERE r.worker_person_id = p.id AND r.voided_at IS NULL AND r.effective_date <= $1::date
    ORDER BY r.effective_date DESC LIMIT 1), 0)::bigint AS muc,
  w.id AS wage_entry_id, w.period_kind_code, w.period_date, w.amount_vnd
FROM person p
LEFT JOIN attendance_day a ON a.worker_person_id = p.id AND a.work_date = $1::date AND a.cancelled_at IS NULL
LEFT JOIN arrival_notice t ON t.worker_person_id = p.id AND t.work_date = $1::date AND t.replaced_at IS NULL
LEFT JOIN wage_entry w ON w.id = (SELECT e.id FROM wage_entry e
    WHERE e.worker_person_id = p.id AND e.voided_at IS NULL
      AND ((e.period_kind_code = 'ngay' AND e.period_date = $1::date)
        OR (e.period_kind_code = 'tuan' AND e.period_date BETWEEN $1::date AND $1::date + 6))
    ORDER BY (e.period_kind_code = 'ngay') DESC, e.id LIMIT 1)
WHERE NOT p.is_owner AND (a.id IS NOT NULL OR t.id IS NOT NULL OR w.period_kind_code = 'ngay')
ORDER BY p.display_name, p.id;
