-- kêu: I-051/1 QD-21
-- QLN-06: gỡ ràng buộc số dương rồi ghi một dòng số 0 — cột tiền mất ràng buộc kiểm nên QD-21 cũng kêu.
ALTER TABLE wage_entry DROP CONSTRAINT wage_entry_positive_amount_check;
INSERT INTO person (display_name) VALUES ('Lỗi cài tiền công số 0');
INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd, created_by_person_id)
SELECT id, 'ngay', date '2026-12-10', 0, id FROM person WHERE display_name = 'Lỗi cài tiền công số 0';
