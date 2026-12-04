-- kêu: I-046/2
-- KC-19 (Claude viết trước): một thứ của sổ đứng dưới hai khoản con ở hai mục theo dõi lượng, cùng tên, cùng đang dùng.
INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('proof-i046-2a', false, true), ('proof-i046-2b', false, true);
INSERT INTO supply_item (name, purchase_unit) VALUES ('proof-i046-2-gao', 'kg');
ALTER TABLE expense_item DROP CONSTRAINT expense_item_supply_item_key;
INSERT INTO expense_item (expense_category_id, tracks_supply, supply_item_id, name)
SELECT c.id, true, s.id, 'proof-i046-2-gao' FROM expense_category c, supply_item s
WHERE c.name IN ('proof-i046-2a', 'proof-i046-2b') AND s.name = 'proof-i046-2-gao';
