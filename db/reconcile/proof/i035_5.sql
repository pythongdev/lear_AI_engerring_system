-- kêu: I-035/5
-- TKK-01: tài khoản đã xoá mà còn giữ số sống.
ALTER TABLE customer_account DROP CONSTRAINT customer_account_deleted_check;
INSERT INTO customer_account (display_name, phone, deleted_at) VALUES ('Lỗi cài khách đã xoá còn số', '0911000351', now());
