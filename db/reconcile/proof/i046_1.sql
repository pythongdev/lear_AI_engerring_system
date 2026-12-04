-- kêu: I-046/1
-- KC-19 (Claude viết trước): khoản con của mục theo dõi lượng mất nối, cờ khoản con vẫn bật.
INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('proof-i046-1', false, true);
INSERT INTO supply_item (name, purchase_unit) VALUES ('proof-i046-1-gao', 'kg');
INSERT INTO expense_item (expense_category_id, tracks_supply, supply_item_id, name)
SELECT c.id, true, s.id, 'proof-i046-1-gao' FROM expense_category c, supply_item s
WHERE c.name = 'proof-i046-1' AND s.name = 'proof-i046-1-gao';
SET CONSTRAINTS ALL IMMEDIATE;
ALTER TABLE expense_item DROP CONSTRAINT expense_item_supply_link_check;
UPDATE expense_item SET supply_item_id = NULL WHERE name = 'proof-i046-1-gao';
