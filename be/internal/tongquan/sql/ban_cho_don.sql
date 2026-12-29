-- VDB-07: bàn chờ dọn, cùng điều kiện với needs_cleaning của ../../ban/sql/doc_cac_ban.sql; mốc là lúc ghi hoá đơn của phiên đóng gần nhất, vì
-- hoá đơn và lần đóng phiên nằm trong một giao dịch (bill_table_session_fkey).
-- name: BanChoDon :many
SELECT m.dining_table_id, max(b.created_at)::timestamptz AS closed_at
FROM table_session_member m JOIN bill b ON b.table_session_id = m.table_session_id
WHERE m.session_closed AND m.cleaned_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM table_session_member x WHERE x.dining_table_id = m.dining_table_id AND NOT x.session_closed)
GROUP BY m.dining_table_id ORDER BY m.dining_table_id;
