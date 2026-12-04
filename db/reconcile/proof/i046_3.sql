-- kêu: I-046/3
-- KC-19 (Claude viết trước): đổi tên một phía (thứ trong sổ) khi trigger kiểm cặp bị tắt.
INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('proof-i046-3', false, true);
INSERT INTO supply_item (name, purchase_unit) VALUES ('proof-i046-3-gao', 'kg');
INSERT INTO expense_item (expense_category_id, tracks_supply, supply_item_id, name)
SELECT c.id, true, s.id, 'proof-i046-3-gao' FROM expense_category c, supply_item s
WHERE c.name = 'proof-i046-3' AND s.name = 'proof-i046-3-gao';
SET CONSTRAINTS ALL IMMEDIATE;
ALTER TABLE supply_item DISABLE TRIGGER supply_item_expense_match_check;
UPDATE supply_item SET name = 'proof-i046-3-gao-khac' WHERE name = 'proof-i046-3-gao';
ALTER TABLE supply_item ENABLE TRIGGER supply_item_expense_match_check;
