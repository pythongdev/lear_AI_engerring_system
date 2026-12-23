-- kêu: I-052/3
-- T-520: gỡ ràng buộc ba cột ẩn rồi ghi một ghi chú đã ẩn mà không có người ẩn, không có lý do.
ALTER TABLE table_session_note DROP CONSTRAINT table_session_note_hidden_trio_check;
INSERT INTO table_session_note (table_session_id, person_id, body, hidden_at)
SELECT min(s.id), pg_temp.bc_nguoi('Chủ quán'), 'lỗi cài ẩn thiếu lý do', now() FROM table_session s;
