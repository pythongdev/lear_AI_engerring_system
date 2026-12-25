-- kêu: I-054/2
-- TQ3-21: gỡ ràng buộc số ngày chia rồi ghi khoản chi chia 0 ngày — không ngày nào trừ nó.
ALTER TABLE expense DROP CONSTRAINT expense_spread_days_range_check;
INSERT INTO expense_category (name, paid_from_till) VALUES ('proof-i054-2', false);
INSERT INTO expense (expense_category_id, amount_vnd, paid_date, spread_days)
SELECT id, 1000, date '2026-12-10', 0 FROM expense_category WHERE name = 'proof-i054-2';
