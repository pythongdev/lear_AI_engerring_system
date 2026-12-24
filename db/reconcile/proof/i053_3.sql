-- kêu: I-053/3
-- TQ3-18: gỡ trigger người làm rồi đặt mức cho chủ quán.
DROP TRIGGER hourly_rate_guard_trg ON hourly_rate;
INSERT INTO person (display_name, is_owner) VALUES ('Lỗi cài mức giờ chủ quán', true);
INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd, created_by_person_id)
SELECT id, date '2026-12-10', 30000, id FROM person WHERE display_name = 'Lỗi cài mức giờ chủ quán';
