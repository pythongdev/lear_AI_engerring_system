-- kêu: I-055/2
-- TKY-19: tắt chốt nợ rồi ghi khoản mua nợ của một mối đã ẩn.
ALTER TABLE expense DISABLE TRIGGER supplier_debt_insert_check;
INSERT INTO supplier (name, hidden_at, hidden_by_person_id) VALUES ('Lỗi cài mối ẩn còn nợ', now(), actor_person_id());
INSERT INTO expense_category (name, paid_from_till) VALUES ('Lỗi cài loại mua nợ', false);
INSERT INTO expense (expense_category_id, amount_vnd, paid_date, supplier_id, on_credit)
SELECT c.id, 1000, date '2026-12-10', s.id, true FROM expense_category c, supplier s WHERE c.name = 'Lỗi cài loại mua nợ' AND s.name = 'Lỗi cài mối ẩn còn nợ';
