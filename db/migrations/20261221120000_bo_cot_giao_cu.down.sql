-- TKK-04 — lùi lát dọn: dựng lại bốn cột rỗng, sáu CHECK và quyền UPDATE theo cột của shop_app như trước bước xuôi.
-- Dữ liệu cũ không trở lại (07-thu-tu-migration.md §5): bộ giao nằm ở sổ địa chỉ customer_delivery_address.
-- customer_account_deleted_guard từ chối sửa dòng đã xoá, nhưng ADD COLUMN không bắn trigger dòng nên không cần mở.
-- Không có đường lùi từ chối (khoá chặn QC-05): bước lùi chỉ thêm cột rỗng, ràng buộc và quyền, không gỡ thứ gì có
-- dữ liệu (chủ repo chọn 2026-12-22). Cột dựng lại nằm cuối bảng — db-check so không tính thứ tự cột của
-- customer_account từ bước này trở xuống (scripts/db-check-down-order.ignore, ADR-169).
ALTER TABLE customer_account
  ADD COLUMN delivery_name text COLLATE "vi-x-icu",
  ADD COLUMN delivery_phone text COLLATE "vi-x-icu",
  ADD COLUMN delivery_address text COLLATE "vi-x-icu",
  ADD COLUMN delivery_updated_at timestamptz,
  ADD CONSTRAINT customer_account_delivery_name_check CHECK (btrim(delivery_name) <> ''),
  ADD CONSTRAINT customer_account_delivery_phone_check CHECK (btrim(delivery_phone) <> ''),
  ADD CONSTRAINT customer_account_delivery_address_check CHECK (btrim(delivery_address) <> ''),
  ADD CONSTRAINT customer_account_delivery_address_length_check CHECK (char_length(delivery_address) <= 300),
  ADD CONSTRAINT customer_account_delivery_name_length_check CHECK (char_length(delivery_name) <= 100),
  ADD CONSTRAINT customer_account_delivery_phone_length_check CHECK (char_length(delivery_phone) <= 20);
GRANT UPDATE (delivery_name, delivery_phone, delivery_address, delivery_updated_at) ON customer_account TO shop_app;
