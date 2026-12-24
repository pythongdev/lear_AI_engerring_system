-- N7 (ADR-175 điểm 6): bàn còn thiếu món, đợi từ đơn đã duyệt còn thiếu cũ nhất; cùng tập đơn với bảng vận hành.
-- name: BanCho :many
SELECT s.id AS table_session_id, min(o.created_at)::timestamptz AS cho_tu,
       (SELECT array_agg(t.label ORDER BY t.id) FROM table_session_member m JOIN dining_table t ON t.id = m.dining_table_id
        WHERE m.table_session_id = s.id)::text[] AS table_labels
FROM table_session s JOIN sales_order o ON o.table_session_id = s.id
WHERE s.status <> 'closed' AND o.id_if_approved IS NOT NULL AND o.status <> 'cancelled'
  AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made'))
GROUP BY s.id
ORDER BY min(o.created_at), s.id;
