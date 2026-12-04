-- kêu: I-046/5
-- KC-19 (Claude viết trước): cặp ngừng dùng đúng cả hai phía từ một giờ trước, rồi một con số mới lọt vào thứ đã ngừng
-- khi trigger khoá phần lượng bị tắt.
INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('proof-i046-5', false, true);
INSERT INTO supply_item (name, purchase_unit) VALUES ('proof-i046-5-gao', 'kg');
INSERT INTO expense_item (expense_category_id, tracks_supply, supply_item_id, name)
SELECT c.id, true, s.id, 'proof-i046-5-gao' FROM expense_category c, supply_item s
WHERE c.name = 'proof-i046-5' AND s.name = 'proof-i046-5-gao';
SET CONSTRAINTS expense_item_supply_match_check, supply_item_expense_match_check DEFERRED;
UPDATE supply_item SET deleted_at = now() - interval '1 hour', deleted_by_person_id = pg_temp.bc_nguoi('Chủ quán')
WHERE name = 'proof-i046-5-gao';
UPDATE expense_item SET deleted_at = now() - interval '1 hour', deleted_by_person_id = pg_temp.bc_nguoi('Chủ quán')
WHERE name = 'proof-i046-5-gao';
SET CONSTRAINTS ALL IMMEDIATE;
ALTER TABLE supply_day_entry DISABLE TRIGGER supply_day_entry_supply_item_stopped_check;
INSERT INTO supply_day_entry (supply_item_id, entry_date, kind_code, entered_measure, person_id)
SELECT id, pg_temp.bc_ngay(), 'used', 0, pg_temp.bc_nguoi('Chủ quán') FROM supply_item WHERE name = 'proof-i046-5-gao';
ALTER TABLE supply_day_entry ENABLE TRIGGER supply_day_entry_supply_item_stopped_check;
