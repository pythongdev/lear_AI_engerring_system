-- KC-19 — I-046, ADR-147; mỗi tập phải rỗng.

-- @@ I-046/1 — cờ mục, cờ khoản con và sự có mặt của nối không khớp
SELECT i.id AS expense_item_id, i.expense_category_id, i.supply_item_id
FROM expense_item i
LEFT JOIN expense_category c ON c.id = i.expense_category_id
LEFT JOIN supply_item s ON s.id = i.supply_item_id
WHERE i.tracks_supply IS DISTINCT FROM c.tracks_supply
   OR i.tracks_supply IS DISTINCT FROM (i.supply_item_id IS NOT NULL)
   OR (i.supply_item_id IS NOT NULL AND s.id IS NULL)

-- @@ I-046/2 — một thứ của sổ đứng dưới nhiều khoản con
SELECT supply_item_id, count(*) AS expense_item_count
FROM expense_item
WHERE supply_item_id IS NOT NULL
GROUP BY supply_item_id
HAVING count(*) > 1

-- @@ I-046/3 — tên khoản con nối khác tên thứ trong sổ
SELECT i.id AS expense_item_id, i.supply_item_id
FROM expense_item i
JOIN supply_item s ON s.id = i.supply_item_id
WHERE i.name IS DISTINCT FROM s.name

-- @@ I-046/4 — trạng thái ngừng của khoản con nối khác thứ trong sổ
SELECT i.id AS expense_item_id, i.supply_item_id
FROM expense_item i
JOIN supply_item s ON s.id = i.supply_item_id
WHERE (i.deleted_at IS NOT NULL) IS DISTINCT FROM (s.deleted_at IS NOT NULL)

-- @@ I-046/5 — con số ghi mới hoặc sửa/dời sau mốc ngừng của thứ trong sổ
SELECT s.id AS supply_item_id, d.id AS supply_day_entry_id, 'ghi mới' AS violation
FROM supply_item s
JOIN supply_day_entry d ON d.supply_item_id = s.id
WHERE s.deleted_at IS NOT NULL AND d.created_at > s.deleted_at
UNION ALL
SELECT s.id AS supply_item_id, r.target_row AS supply_day_entry_id, 'sửa hoặc dời' AS violation
FROM supply_item s
JOIN record_revision r ON r.target_table_code = 'supply_day_entry'
  AND (r.before_image->>'supply_item_id' = s.id::text
       OR r.after_image->>'supply_item_id' = s.id::text)
WHERE s.deleted_at IS NOT NULL AND r.revised_at > s.deleted_at
