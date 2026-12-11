-- kêu: I-048/2
-- TKK-01: gỡ chỉ mục một mặc định rồi đặt hai địa chỉ mặc định.
DROP INDEX customer_delivery_address_default_key;
INSERT INTO customer_account (display_name, phone) VALUES ('Lỗi cài hai mặc định', '0911000482');
INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address, is_default)
SELECT c.id, 'Chỗ ' || g, '0911000482', 'Số ' || g || ' ngõ lỗi cài', true
FROM customer_account c, generate_series(1, 2) g WHERE c.phone = '0911000482';
