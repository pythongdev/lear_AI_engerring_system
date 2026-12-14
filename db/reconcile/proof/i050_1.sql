-- kêu: I-050/1
-- QLN-02: gỡ chỉ mục một tin hiệu lực rồi gửi hai tin cho cùng người, cùng ngày.
DROP INDEX arrival_notice_one_live_key;
INSERT INTO person (display_name) VALUES ('Lỗi cài hai tin giờ đến');
INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id)
SELECT id, date '2026-12-15', timestamptz '2026-12-15 05:30:00+07', 'proof-i050-1a', id
FROM person WHERE display_name = 'Lỗi cài hai tin giờ đến';
INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id)
SELECT id, date '2026-12-15', timestamptz '2026-12-15 06:00:00+07', 'proof-i050-1b', id
FROM person WHERE display_name = 'Lỗi cài hai tin giờ đến';
