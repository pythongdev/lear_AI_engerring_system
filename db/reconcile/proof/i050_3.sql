-- kêu: I-050/3
-- QLN-02: gỡ trigger chặn sửa rồi xác nhận một tin đã bị thay.
DROP TRIGGER arrival_notice_update_check ON arrival_notice;
INSERT INTO person (display_name) VALUES ('Lỗi cài xác nhận tin đã thay');
INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id, sent_at,
                            replaced_at)
SELECT id, date '2026-12-15', timestamptz '2026-12-15 05:30:00+07', 'proof-i050-3', id,
       timestamptz '2026-12-14 20:00:00+07', timestamptz '2026-12-14 20:20:00+07'
FROM person WHERE display_name = 'Lỗi cài xác nhận tin đã thay';
UPDATE arrival_notice SET confirmed_at = timestamptz '2026-12-14 20:30:00+07', confirmed_by_person_id = worker_person_id
WHERE submission_code = 'proof-i050-3';
