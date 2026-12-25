-- kêu: I-054/3
-- TQ3-21: gỡ ràng buộc số ngày chia rồi ghi khoản thưởng chia 0 ngày.
ALTER TABLE holiday_bonus DROP CONSTRAINT holiday_bonus_spread_days_range_check;
INSERT INTO person (display_name) VALUES ('Lỗi cài thưởng chia 0 ngày');
INSERT INTO holiday_bonus (worker_person_id, amount_vnd, paid_date, spread_days)
SELECT id, 1000, date '2026-12-10', 0 FROM person WHERE display_name = 'Lỗi cài thưởng chia 0 ngày';
