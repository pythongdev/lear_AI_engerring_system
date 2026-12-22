-- YEUTHICHMOI-09 (tầng 1): bộ món của khách cất một khoá ảnh trình bày tuỳ chọn (ADR-168). Database chỉ kiểm DẠNG khoá
-- (chữ thường, số, gạch nối, 1–40 ký tự); danh sách khoá hợp lệ là enum của hợp đồng, backend kiểm (ADR-168 điểm 2–3), nên
-- một khoá đúng dạng mà không có trong danh sách vẫn cất được ở đây. Vai ghi đổi được khoá như đổi tên bộ.
-- Viết trước migration (Claude Code, 2026-12-21): đỏ cho tới khi migration dựng.
--
-- Tên Claude chốt: cột customer_favourite_set.image_code text NULL;
--   customer_favourite_set_image_code_format_check (check_violation): image_code IS NULL OR image_code ~ '^[a-z0-9-]{1,40}$'.
-- Quyền vai shop_app: UPDATE (name, removed_at, image_code) của bộ.

DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-yt09_favourite_set_image_key', true); END $$;
DO $$
DECLARE k bigint; s1 bigint; s2 bigint; ten text; v text;
BEGIN
  SET LOCAL ROLE shop_app;
  INSERT INTO customer_account (phone, display_name) VALUES ('0987000901', 'test-khách yt09') RETURNING id INTO k;
  -- Bộ cũ không ảnh: NULL là chưa chọn.
  INSERT INTO customer_favourite_set (customer_account_id, kind, name) VALUES (k, 'rieng', 'Không ảnh') RETURNING id INTO s1;
  SELECT image_code INTO v FROM customer_favourite_set WHERE id = s1;
  IF v IS NOT NULL THEN RAISE EXCEPTION 'YT-09: bộ thêm không ảnh mang khoá %', v; END IF;
  -- Bộ có ảnh; khoá đúng dạng ngoài danh sách vẫn cất (danh sách là việc của backend).
  INSERT INTO customer_favourite_set (customer_account_id, kind, name, image_code) VALUES (k, 'da_luu', 'Có ảnh', 'suat-trung')
  RETURNING id INTO s2;
  UPDATE customer_favourite_set SET image_code = 'anh-da-bo-1' WHERE id = s2;
  UPDATE customer_favourite_set SET image_code = NULL WHERE id = s2;
  UPDATE customer_favourite_set SET image_code = 'gio' WHERE id = s1;
  SELECT image_code INTO v FROM customer_favourite_set WHERE id = s1;
  IF v IS DISTINCT FROM 'gio' THEN RAISE EXCEPTION 'YT-09: đổi khoá ảnh bằng vai ghi đọc lại %', v; END IF;
  RAISE NOTICE 'YT-09 dương: không ảnh, có ảnh, đổi, bỏ ảnh bằng vai ghi';

  -- Ca âm: khoá sai dạng.
  FOREACH v IN ARRAY ARRAY['Suat-trung', 'suat trung', '', 'anh/../x', repeat('a', 41)] LOOP
    BEGIN
      UPDATE customer_favourite_set SET image_code = v WHERE id = s1;
      RAISE EXCEPTION 'YT-09: database KHÔNG từ chối khoá ảnh sai dạng %', quote_literal(v);
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten IS DISTINCT FROM 'customer_favourite_set_image_code_format_check' THEN
        RAISE EXCEPTION 'YT-09: khoá % bị từ chối bằng %', quote_literal(v), ten;
      END IF;
    END;
  END LOOP;
  RAISE NOTICE 'YT-09 âm: khoá sai dạng bị customer_favourite_set_image_code_format_check từ chối';
  RESET ROLE;
END $$;
