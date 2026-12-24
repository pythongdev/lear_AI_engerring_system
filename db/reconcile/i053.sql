-- TQ3-18 — I-053, ADR-182 điểm 3; mỗi tập phải rỗng.

-- @@ I-053/1 — mức mỗi giờ không lớn hơn 0
SELECT id, worker_person_id, amount_vnd FROM hourly_rate WHERE amount_vnd <= 0

-- @@ I-053/2 — một người, một ngày hiệu lực có hơn một mức chưa bỏ
SELECT worker_person_id, effective_date, count(*) AS so_dong
FROM hourly_rate
WHERE voided_at IS NULL
GROUP BY worker_person_id, effective_date
HAVING count(*) > 1

-- @@ I-053/3 — mức mỗi giờ của chủ quán
SELECT r.id, r.worker_person_id FROM hourly_rate r JOIN person p ON p.id = r.worker_person_id WHERE p.is_owner

-- @@ I-053/4 — bảng mức nối với bảng ngoài người (sổ tiền công, két…)
SELECT c.conname, src.relname AS source_table, dst.relname AS target_table
FROM pg_constraint c
JOIN pg_class src ON src.oid = c.conrelid
JOIN pg_class dst ON dst.oid = c.confrelid
JOIN pg_namespace sn ON sn.oid = src.relnamespace
WHERE c.contype = 'f' AND sn.nspname = 'shop'
  AND ((src.relname = 'hourly_rate' AND dst.relname <> 'person') OR dst.relname = 'hourly_rate')
