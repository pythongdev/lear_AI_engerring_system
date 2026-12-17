-- kêu: I-051/3
-- QLN-06: gỡ chỉ mục một dòng sống rồi ghi hai dòng cùng người, cùng kỳ.
DROP INDEX wage_entry_one_live_key;
INSERT INTO person (display_name) VALUES ('Lỗi cài hai dòng một kỳ');
INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd, created_by_person_id)
SELECT id, 'ngay', date '2026-12-10', 1000, id FROM person WHERE display_name = 'Lỗi cài hai dòng một kỳ';
INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd, created_by_person_id)
SELECT id, 'ngay', date '2026-12-10', 2000, id FROM person WHERE display_name = 'Lỗi cài hai dòng một kỳ';
