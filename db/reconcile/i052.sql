-- T-520 — I-052, ADR-168; mỗi tập phải rỗng. Hạn hết ngày bán là luật của cửa (tầng 3, T-521), không có tập ở đây.

-- @@ I-052/1 — lượt sao ngoài 1…5
SELECT id, table_session_id, stars FROM table_session_rating WHERE stars NOT BETWEEN 1 AND 5

-- @@ I-052/2 — một phiên, một khoá máy có hơn một lượt sao hiện hành
SELECT table_session_id, device_key, count(*) AS so_luot
FROM table_session_rating
WHERE replaced_at IS NULL
GROUP BY table_session_id, device_key
HAVING count(*) > 1

-- @@ I-052/3 — dòng đã ẩn thiếu người, lúc hay lý do; hoặc có người · lý do mà không có lúc ẩn
SELECT 'table_session_rating' AS bang, id FROM table_session_rating
WHERE (hidden_at IS NULL) <> (hidden_by_person_id IS NULL) OR (hidden_at IS NULL) <> (hidden_reason IS NULL)
   OR (hidden_reason IS NOT NULL AND hidden_reason !~ '[^[:space:]]')
UNION ALL
SELECT 'table_session_note', id FROM table_session_note
WHERE (hidden_at IS NULL) <> (hidden_by_person_id IS NULL) OR (hidden_at IS NULL) <> (hidden_reason IS NULL)
   OR (hidden_reason IS NOT NULL AND hidden_reason !~ '[^[:space:]]')

-- @@ I-052/4 — vết cho thấy số sao, chữ ghi chú, phiên, máy hay người viết đổi sau khi ghi; mốc thay đổi lần hai; dòng đã ẩn bị đổi hay bỏ ẩn
-- Lần đổi vượt vết (tắt trigger vết) không câu nào thấy; QD-52 kêu khi trigger vết còn tắt.
SELECT r.target_table_code AS bang, r.target_row AS dong, r.revised_at AS luc
FROM record_revision r
WHERE r.target_table_code IN ('table_session_rating', 'table_session_note')
  AND (   r.before_image -> 'table_session_id'    IS DISTINCT FROM r.after_image -> 'table_session_id'
       OR r.before_image -> 'created_at'          IS DISTINCT FROM r.after_image -> 'created_at'
       OR r.before_image -> 'stars'               IS DISTINCT FROM r.after_image -> 'stars'
       OR r.before_image -> 'device_key'          IS DISTINCT FROM r.after_image -> 'device_key'
       OR r.before_image -> 'body'                IS DISTINCT FROM r.after_image -> 'body'
       OR r.before_image -> 'person_id'           IS DISTINCT FROM r.after_image -> 'person_id'
       OR (r.before_image ->> 'replaced_at' IS NOT NULL
           AND r.before_image -> 'replaced_at' IS DISTINCT FROM r.after_image -> 'replaced_at')
       OR (r.before_image ->> 'hidden_at' IS NOT NULL
           AND (   r.before_image -> 'hidden_at'           IS DISTINCT FROM r.after_image -> 'hidden_at'
                OR r.before_image -> 'hidden_by_person_id' IS DISTINCT FROM r.after_image -> 'hidden_by_person_id'
                OR r.before_image -> 'hidden_reason'       IS DISTINCT FROM r.after_image -> 'hidden_reason')))

-- @@ I-052/5 — hai sổ nhận xét nối với bảng ngoài phiên bàn và người (hoá đơn, két…), hoặc bảng nào trỏ tới chúng
SELECT c.conname, src.relname AS source_table, dst.relname AS target_table
FROM pg_constraint c
JOIN pg_class src ON src.oid = c.conrelid
JOIN pg_class dst ON dst.oid = c.confrelid
JOIN pg_namespace sn ON sn.oid = src.relnamespace
WHERE c.contype = 'f' AND sn.nspname = 'shop'
  AND (   (src.relname IN ('table_session_rating', 'table_session_note') AND dst.relname NOT IN ('table_session', 'person'))
       OR dst.relname IN ('table_session_rating', 'table_session_note'))
