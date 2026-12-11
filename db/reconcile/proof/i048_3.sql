-- kêu: I-048/3
-- TKK-01: gỡ CHECK đã bỏ thì không mặc định rồi bỏ một địa chỉ mặc định.
ALTER TABLE customer_delivery_address DROP CONSTRAINT customer_delivery_address_removed_not_default_check;
INSERT INTO customer_account (display_name, phone) VALUES ('Lỗi cài bỏ mà mặc định', '0911000483');
INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address, is_default, removed_at)
SELECT id, 'Nhà', '0911000483', 'Số 1 ngõ lỗi cài', true, now() FROM customer_account WHERE phone = '0911000483';
