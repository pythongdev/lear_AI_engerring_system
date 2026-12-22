-- YEUTHICHMOI-09: đường lùi từ chối khi còn bộ đã chọn ảnh; không bỏ lựa chọn của khách.
LOCK TABLE customer_favourite_set IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM customer_favourite_set WHERE image_code IS NOT NULL) THEN
    RAISE EXCEPTION 'customer_favourite_set_image_code_in_use';
  END IF;
END $$;
REVOKE UPDATE (image_code) ON customer_favourite_set FROM shop_app;
ALTER TABLE customer_favourite_set DROP CONSTRAINT customer_favourite_set_image_code_format_check;
ALTER TABLE customer_favourite_set DROP COLUMN image_code;
