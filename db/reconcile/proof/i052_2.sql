-- kêu: I-052/2
-- T-520: gỡ chỉ mục một lượt hiện hành rồi ghi hai lượt cùng phiên, cùng khoá máy, chưa thay.
DROP INDEX table_session_rating_one_current_key;
INSERT INTO table_session_rating (table_session_id, device_key, stars)
SELECT min(id), '00000000-0000-4000-8000-000000000522', 4 FROM table_session;
INSERT INTO table_session_rating (table_session_id, device_key, stars)
SELECT min(id), '00000000-0000-4000-8000-000000000522', 5 FROM table_session;
