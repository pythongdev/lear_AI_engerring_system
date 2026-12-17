-- kêu: I-051/2
-- QLN-06: gỡ ràng buộc thứ Bảy rồi ghi kỳ tuần mang thứ Sáu.
ALTER TABLE wage_entry DROP CONSTRAINT wage_entry_week_ends_saturday_check;
INSERT INTO person (display_name) VALUES ('Lỗi cài tuần không thứ Bảy');
INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd, created_by_person_id)
SELECT id, 'tuan', date '2026-12-11', 1000, id FROM person WHERE display_name = 'Lỗi cài tuần không thứ Bảy';
