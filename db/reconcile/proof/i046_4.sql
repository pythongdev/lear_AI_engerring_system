-- kêu: I-046/4
-- KC-19 (Claude viết trước): ngừng dùng một phía (khoản con) khi trigger kiểm cặp bị tắt; thứ trong sổ vẫn đang dùng.
INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('proof-i046-4', false, true);
INSERT INTO supply_item (name, purchase_unit) VALUES ('proof-i046-4-gao', 'kg');
INSERT INTO expense_item (expense_category_id, tracks_supply, supply_item_id, name)
SELECT c.id, true, s.id, 'proof-i046-4-gao' FROM expense_category c, supply_item s
WHERE c.name = 'proof-i046-4' AND s.name = 'proof-i046-4-gao';
SET CONSTRAINTS ALL IMMEDIATE;
ALTER TABLE expense_item DISABLE TRIGGER expense_item_supply_match_check;
UPDATE expense_item SET deleted_at = now(), deleted_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE name = 'proof-i046-4-gao';
ALTER TABLE expense_item ENABLE TRIGGER expense_item_supply_match_check;
