-- kêu: I-050/2
-- QLN-02: gỡ CHECK chỉ người nhận xác nhận rồi để người khác xác nhận hộ.
ALTER TABLE arrival_notice DROP CONSTRAINT arrival_notice_confirmed_by_worker_check;
INSERT INTO person (display_name) VALUES ('Lỗi cài người nhận tin'), ('Lỗi cài người xác nhận hộ');
INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_by_person_id, sent_at,
                            confirmed_at, confirmed_by_person_id)
SELECT n.id, date '2026-12-15', timestamptz '2026-12-15 05:30:00+07', 'proof-i050-2', n.id,
       timestamptz '2026-12-14 20:00:00+07', timestamptz '2026-12-14 20:10:00+07', h.id
FROM person n, person h
WHERE n.display_name = 'Lỗi cài người nhận tin' AND h.display_name = 'Lỗi cài người xác nhận hộ';
