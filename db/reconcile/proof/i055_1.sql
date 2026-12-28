-- kêu: I-055/1
-- TKY-19: tắt chốt nợ rồi ghi một lần trả cho mối chưa mua nợ lần nào.
ALTER TABLE supplier_payment DISABLE TRIGGER supplier_debt_check;
INSERT INTO supplier (name) VALUES ('Lỗi cài mối trả thừa');
INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code)
SELECT id, 1000, date '2026-12-10', false, '00000000-0000-0000-0000-000000000551' FROM supplier WHERE name = 'Lỗi cài mối trả thừa';
