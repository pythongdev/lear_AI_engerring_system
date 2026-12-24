-- QLN-02 — I-050, ADR-160 điểm 1 · 2; mỗi tập phải rỗng.

-- @@ I-050/1 — một người, một ngày làm có hơn một tin giờ đến đang hiệu lực
SELECT worker_person_id, work_date, count(*) AS so_tin
FROM arrival_notice
WHERE replaced_at IS NULL
GROUP BY worker_person_id, work_date
HAVING count(*) > 1

-- @@ I-050/2 — tin giờ đến được xác nhận bởi người khác người nhận
SELECT id, worker_person_id, confirmed_by_person_id FROM arrival_notice
WHERE confirmed_by_person_id IS NOT NULL AND confirmed_by_person_id <> worker_person_id

-- @@ I-050/3 — tin giờ đến được xác nhận sau lúc đã bị thay
SELECT id, worker_person_id, confirmed_at, replaced_at FROM arrival_notice
WHERE confirmed_at IS NOT NULL AND replaced_at IS NOT NULL AND confirmed_at > replaced_at

-- @@ I-050/4 — tin có giờ hẹn về không sau giờ hẹn đến
SELECT id, worker_person_id, arrive_at, leave_at FROM arrival_notice WHERE leave_at <= arrive_at
