-- kêu: I-048/1
-- TKK-01: gỡ trigger trần rồi thêm địa chỉ chưa bỏ thứ sáu.
DROP TRIGGER customer_delivery_address_limit_check ON customer_delivery_address;
INSERT INTO customer_account (display_name, phone) VALUES ('Lỗi cài sáu địa chỉ', '0911000481');
INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address, is_default)
SELECT c.id, 'Chỗ ' || g, '0911000481', 'Số ' || g || ' ngõ lỗi cài', g = 1
FROM customer_account c, generate_series(1, 6) g WHERE c.phone = '0911000481';
