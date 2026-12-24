-- kêu: I-053/1 QD-21
-- TQ3-18: gỡ ràng buộc số dương rồi ghi mức 0 — cột tiền mất ràng buộc kiểm nên QD-21 cũng kêu.
ALTER TABLE hourly_rate DROP CONSTRAINT hourly_rate_positive_amount_check;
INSERT INTO person (display_name) VALUES ('Lỗi cài mức giờ số 0');
INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd, created_by_person_id)
SELECT id, date '2026-12-10', 0, id FROM person WHERE display_name = 'Lỗi cài mức giờ số 0';
