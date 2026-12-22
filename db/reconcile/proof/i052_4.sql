-- kêu: I-052/4
-- T-520: chủ lược đồ sửa chữ một ghi chú đã ghi (vai ghi không có UPDATE cột chữ); lần sửa có lý do nên để lại vết.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-052/4', true);
END $$;
INSERT INTO table_session_note (table_session_id, person_id, body)
SELECT min(s.id), pg_temp.bc_nguoi('Chủ quán'), 'chữ ghi lúc đầu' FROM table_session s;
UPDATE table_session_note SET body = 'chữ đã bị sửa' WHERE body = 'chữ ghi lúc đầu';
