-- Lùi bữa đang mở của bàn :ban về hôm qua. Chỉ chạy trên máy sạch: ../ban-bo-quen.sh và ../CHU-10/buoc.mjs gọi.
SET client_min_messages = notice;
BEGIN;
SET LOCAL session_replication_role = replica;
CREATE TEMP TABLE bua ON COMMIT DROP AS
  SELECT s.id FROM table_session s JOIN table_session_member m ON m.table_session_id = s.id
  JOIN qr_code q ON q.dining_table_id = m.dining_table_id WHERE q.code = :'ban' AND s.status <> 'closed';
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM bua) THEN RAISE EXCEPTION 'bàn này chưa có khách nào đang ngồi'; END IF; END $$;
UPDATE table_session SET created_at = created_at - interval '1 day' WHERE id IN (SELECT id FROM bua);
UPDATE table_session_member SET created_at = created_at - interval '1 day' WHERE table_session_id IN (SELECT id FROM bua);
UPDATE station_job SET created_at = created_at - interval '1 day'
  WHERE sales_order_id IN (SELECT id FROM sales_order WHERE table_session_id IN (SELECT id FROM bua));
UPDATE order_line SET created_at = created_at - interval '1 day', priced_at = priced_at - interval '1 day'
  WHERE sales_order_id IN (SELECT id FROM sales_order WHERE table_session_id IN (SELECT id FROM bua));
UPDATE sales_order SET created_at = created_at - interval '1 day' WHERE table_session_id IN (SELECT id FROM bua);
COMMIT;
