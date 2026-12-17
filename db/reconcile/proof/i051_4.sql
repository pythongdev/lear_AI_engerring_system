-- kêu: I-051/4
-- QLN-06: gỡ trigger người làm rồi ghi tiền công cho chủ quán.
DROP TRIGGER wage_entry_guard_trg ON wage_entry;
INSERT INTO person (display_name, is_owner) VALUES ('Lỗi cài tiền công chủ quán', true);
INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd, created_by_person_id)
SELECT id, 'ngay', date '2026-12-10', 1000, id FROM person WHERE display_name = 'Lỗi cài tiền công chủ quán';
