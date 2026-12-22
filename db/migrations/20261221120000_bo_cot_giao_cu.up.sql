-- TKK-04 — ADR-156 điểm 10, lát dọn. Ý định: docs/product/2-db/34-luoc-do-doi-xoa-tai-khoan-khach.md §6.
-- Bộ giao một dòng trên customer_account đã chép sang sổ địa chỉ ở 20261211120000 (TKK-01); backend thôi đọc và ghi
-- từ TKK-02, FE thôi đọc từ TKK-05. Bỏ sáu CHECK tường minh (Gate 1g trừ tên đã bỏ) rồi bỏ bốn cột; quyền UPDATE
-- theo cột của shop_app trên bốn cột này mất cùng cột.
ALTER TABLE customer_account
  DROP CONSTRAINT customer_account_delivery_name_check,
  DROP CONSTRAINT customer_account_delivery_phone_check,
  DROP CONSTRAINT customer_account_delivery_address_check,
  DROP CONSTRAINT customer_account_delivery_name_length_check,
  DROP CONSTRAINT customer_account_delivery_phone_length_check,
  DROP CONSTRAINT customer_account_delivery_address_length_check,
  DROP COLUMN delivery_name,
  DROP COLUMN delivery_phone,
  DROP COLUMN delivery_address,
  DROP COLUMN delivery_updated_at;
