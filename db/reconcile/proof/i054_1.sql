-- kêu: I-054/1
-- TQ3-21: gỡ trigger cách chia rồi cho một khoản mua thứ có theo dõi lượng mang tháng hoá đơn — trừ hai lần.
DROP TRIGGER expense_allocation_category_check ON expense;
INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('proof-i054-1', false, true);
INSERT INTO supply_item (name, purchase_unit) VALUES ('proof-i054-1-gao', 'kg');
INSERT INTO expense_item (expense_category_id, tracks_supply, supply_item_id, name)
SELECT c.id, true, s.id, 'proof-i054-1-gao' FROM expense_category c, supply_item s
WHERE c.name = 'proof-i054-1' AND s.name = 'proof-i054-1-gao';
INSERT INTO expense (expense_category_id, expense_item_id, amount_vnd, paid_date, received_date, bill_month)
SELECT x.expense_category_id, x.id, 1000, date '2026-12-10', date '2026-12-10', date '2026-12-01'
FROM expense_item x WHERE x.name = 'proof-i054-1-gao';
