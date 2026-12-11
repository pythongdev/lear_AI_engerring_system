-- kêu: I-048/4 QD-62
-- TKK-01: gỡ CHECK dạng số người nhận (cũng là trần độ dài của cột) rồi cất số +84.
ALTER TABLE customer_delivery_address DROP CONSTRAINT customer_delivery_address_recipient_phone_check;
INSERT INTO customer_account (display_name, phone) VALUES ('Lỗi cài số người nhận', '0911000484');
INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address, is_default)
SELECT id, 'Nhà', '+84911000484', 'Số 1 ngõ lỗi cài', true FROM customer_account WHERE phone = '0911000484';
