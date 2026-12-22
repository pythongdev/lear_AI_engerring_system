-- kêu: I-052/1
-- T-520: gỡ ràng buộc 1…5 rồi ghi một lượt sao 0 cho phiên đầu.
ALTER TABLE table_session_rating DROP CONSTRAINT table_session_rating_stars_check;
INSERT INTO table_session_rating (table_session_id, device_key, stars)
SELECT min(id), gen_random_uuid(), 0 FROM table_session;
