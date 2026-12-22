-- YEUTHICHMOI-09 (ADR-168): bộ món của khách cất một khoá ảnh trình bày tuỳ chọn. NULL = chưa chọn (ô trống). Database chỉ
-- kiểm dạng khoá; danh sách khoá hợp lệ là enum FavouriteSetImageKey của hợp đồng, backend kiểm — bỏ một ảnh khỏi danh sách
-- không cần migration (ADR-168 điểm 3).
ALTER TABLE customer_favourite_set ADD COLUMN image_code text;
ALTER TABLE customer_favourite_set ADD CONSTRAINT customer_favourite_set_image_code_format_check
  CHECK (image_code IS NULL OR image_code ~ '^[a-z0-9-]{1,40}$');
GRANT UPDATE (image_code) ON customer_favourite_set TO shop_app;
