-- QLN-06 — I-051, ADR-166; mỗi tập phải rỗng.

-- @@ I-051/1 — dòng tiền công có số không lớn hơn 0
SELECT id, worker_person_id, amount_vnd FROM wage_entry WHERE amount_vnd <= 0

-- @@ I-051/2 — dòng kỳ tuần không mang ngày thứ Bảy
SELECT id, worker_person_id, period_date FROM wage_entry
WHERE period_kind_code = 'tuan' AND extract(isodow FROM period_date) <> 6

-- @@ I-051/3 — một người, một kỳ có hơn một dòng tiền công chưa bỏ
SELECT worker_person_id, period_kind_code, period_date, count(*) AS so_dong
FROM wage_entry
WHERE voided_at IS NULL
GROUP BY worker_person_id, period_kind_code, period_date
HAVING count(*) > 1

-- @@ I-051/4 — dòng tiền công của chủ quán, hoặc chủ quán có nhịp trả
SELECT 'wage_entry' AS bang, w.id FROM wage_entry w JOIN person p ON p.id = w.worker_person_id WHERE p.is_owner
UNION ALL
SELECT 'person', p.id FROM person p WHERE p.is_owner AND p.pay_rhythm_code IS NOT NULL

-- @@ I-051/5 — sổ tiền công nối với bảng ngoài người (két, đối chiếu…)
SELECT c.conname, src.relname AS source_table, dst.relname AS target_table
FROM pg_constraint c
JOIN pg_class src ON src.oid = c.conrelid
JOIN pg_class dst ON dst.oid = c.confrelid
JOIN pg_namespace sn ON sn.oid = src.relnamespace
WHERE c.contype = 'f' AND sn.nspname = 'shop'
  AND ((src.relname = 'wage_entry' AND dst.relname <> 'person') OR dst.relname = 'wage_entry')
