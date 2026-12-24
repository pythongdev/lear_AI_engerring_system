-- kêu: I-050/4
-- TQ3-18: gỡ ràng buộc thứ tự giờ rồi gửi tin hẹn về trước giờ hẹn đến.
ALTER TABLE arrival_notice DROP CONSTRAINT arrival_notice_leave_after_arrive_check;
INSERT INTO person (display_name) VALUES ('Lỗi cài giờ hẹn về');
INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, leave_at, submission_code, sent_by_person_id)
SELECT id, date '2026-12-15', timestamptz '2026-12-15 05:30:00+07', timestamptz '2026-12-15 05:00:00+07', 'proof-i050-4', id
FROM person WHERE display_name = 'Lỗi cài giờ hẹn về';
