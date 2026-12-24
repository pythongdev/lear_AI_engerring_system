-- I-037 (tầng 1), ADR-135, T-278: Google không tự cấp quyền làm việc.
-- Viết trước migration 20261101120000_google_work_access; đỏ khi bảng liên kết chưa có.
-- Bộ kiểm chạy trong transaction ngoài và ROLLBACK, không để lại dữ liệu thử.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i037_staff_google_identity', true); END $$;
DO $$
DECLARE chu bigint; nv bigint; nv2 bigint; chu_account bigint; a1 bigint; a2 bigint; a3 bigint; pending_account bigint;
        k1 bigint; k2 bigint; g1 bigint; g2 bigint; link_id bigint; n bigint; after_n bigint; row_name text;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-i037-chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-i037-người làm') RETURNING id INTO nv;
  INSERT INTO person (display_name) VALUES ('test-i037-người làm hai') RETURNING id INTO nv2;
  INSERT INTO account (email, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id)
  VALUES ('test.i037.owner@gmail.com', 'test-i037-chủ quán', 'hoat_dong', chu, 'owner', now(), chu) RETURNING id INTO chu_account;
  INSERT INTO account (email, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id)
  VALUES ('test.i037.worker@gmail.com', 'test-i037-người làm', 'hoat_dong', nv, 'quay', now(), chu) RETURNING id INTO a1;
  INSERT INTO account (email, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id)
  VALUES ('test.i037.other@gmail.com', 'test-i037-người làm hai', 'hoat_dong', nv2, 'gap_banh', now(), chu) RETURNING id INTO a2;
  INSERT INTO account (email, requested_display_name)
  VALUES ('test.i037.pending@gmail.com', 'test-i037-chờ cấp quyền') RETURNING id INTO pending_account;
  INSERT INTO customer_account (email, display_name) VALUES ('test.i037.one@gmail.com', 'test-i037-Google một') RETURNING id INTO k1;
  INSERT INTO customer_account (email, display_name) VALUES ('test.i037.two@gmail.com', 'test-i037-Google hai') RETURNING id INTO k2;
  INSERT INTO customer_google_identity (customer_account_id, google_sub_code) VALUES (k1, 'test-i037-google-sub-one') RETURNING id INTO g1;
  INSERT INTO customer_google_identity (customer_account_id, google_sub_code) VALUES (k2, 'test-i037-google-sub-two') RETURNING id INTO g2;

  -- Đỏ trước lược đồ: test phải truy cập bảng thật, không dùng to_regclass rồi bỏ qua.
  SELECT count(*) INTO n FROM account_google_identity;
  SET LOCAL ROLE shop_app;
  PERFORM set_config('shop.actor_person_id', '', true);
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a1, g1, chu);
    RAISE EXCEPTION 'I-037: actor khách/trống vẫn cấp được quyền Google';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_actor_check' THEN RAISE; END IF;
  END;
  PERFORM set_config('shop.actor_person_id', nv::text, true);
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a1, g1, nv);
    RAISE EXCEPTION 'I-037: người làm không phải chủ quán vẫn cấp được Google';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_owner_check' THEN RAISE; END IF;
  END;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a1, g1, nv);
    RAISE EXCEPTION 'I-037: người cấp ghi trong dòng khác actor giao dịch';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_actor_check' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (pending_account, g1, chu);
    RAISE EXCEPTION 'I-037: account chờ duyệt được gắn Google';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_active_account_check' THEN RAISE; END IF;
  END;
  RESET ROLE;

  -- Account đã có trước giao dịch: vết thêm dòng con phải chụp trên account như các lát I-018.
  -- Bộ kiểm ngoài dùng một transaction nên khai thời gian cũ trong fixture để đi qua nhánh ấy.
  UPDATE account SET created_at = now() - interval '1 minute' WHERE id = a1;
  SET LOCAL ROLE shop_app;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', '', true);
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a1, g1, chu);
    RAISE EXCEPTION 'I-037: gắn Google vào account đã có không cần lý do cho vết';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'record_revision_reason_declared_check' THEN RAISE; END IF;
  END;
  PERFORM set_config('shop.revision_reason', 'test-i037-chủ quán gắn Google', true);
  INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id)
  VALUES (a1, g1, chu) RETURNING id INTO link_id;
  IF NOT EXISTS (SELECT 1 FROM account_google_identity WHERE id = link_id AND account_id = a1
                 AND customer_google_identity_id = g1 AND created_by_person_id = chu) THEN
    RAISE EXCEPTION 'I-037: không đọc lại được liên kết vừa cấp';
  END IF;
  IF EXISTS (SELECT 1 FROM account_password WHERE account_id = a1) THEN
    RAISE EXCEPTION 'I-037: nối Google tự tạo mật khẩu';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'account' AND target_row = a1
                 AND reason = 'test-i037-chủ quán gắn Google' AND person_id = chu
                 AND before_image -> 'account_google_identity' = '[]'::jsonb
                 AND after_image -> 'account_google_identity' @> jsonb_build_array(jsonb_build_object('id', link_id))) THEN
    RAISE EXCEPTION 'I-037: gắn Google vào account đã có không để lại vết dòng con';
  END IF;
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a2, g1, chu);
    RAISE EXCEPTION 'I-037: một Google được gắn hai account';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_customer_google_key' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a1, g2, chu);
    RAISE EXCEPTION 'I-037: một account được gắn hai Google';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_account_key' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (999999991, g2, chu);
    RAISE EXCEPTION 'I-037: Google gắn account không tồn tại';
  EXCEPTION WHEN foreign_key_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_account_fkey' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a2, 999999992, chu);
    RAISE EXCEPTION 'I-037: liên kết nhận Google chưa được xác minh/lưu';
  EXCEPTION WHEN foreign_key_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_customer_google_fkey' THEN RAISE; END IF;
  END;
  BEGIN
    UPDATE account_google_identity SET account_id = a2 WHERE id = link_id;
    RAISE EXCEPTION 'I-037: shop_app sửa được liên kết';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    DELETE FROM account_google_identity WHERE id = link_id;
    RAISE EXCEPTION 'I-037: shop_app xoá được liên kết';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;
  PERFORM set_config('shop.revision_reason', 'test-i037-khoá account', true);
  UPDATE account SET status = 'khoa' WHERE id = a2;
  SET LOCAL ROLE shop_app;
  BEGIN
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a2, g2, chu);
    RAISE EXCEPTION 'I-037: account khoá vẫn nhận liên kết mới';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS row_name = CONSTRAINT_NAME;
    IF row_name <> 'account_google_identity_active_account_check' THEN RAISE; END IF;
  END;
  RESET ROLE;

  -- Chủ quán có thể gắn Google của chính mình với account owner đã được khởi tạo.
  SET LOCAL ROLE shop_app;
  INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (chu_account, g2, chu);
  RESET ROLE;

  -- Xung đột ở bước gắn phải lùi cả account/person được tạo trong cùng giao dịch con.
  SELECT count(*) INTO n FROM person;
  BEGIN
    INSERT INTO person (display_name) VALUES ('test-i037-không để orphan') RETURNING id INTO nv2;
    INSERT INTO account (email, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id)
    VALUES ('test.i037.rollback@gmail.com', 'test-i037-không để orphan', 'hoat_dong', nv2, 'trang_banh', now(), chu) RETURNING id INTO a3;
    INSERT INTO account_google_identity (account_id, customer_google_identity_id, created_by_person_id) VALUES (a3, g1, chu);
    RAISE EXCEPTION 'I-037: xung đột không xảy ra ở cuối giao dịch cấp quyền';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  SELECT count(*) INTO after_n FROM person;
  IF after_n <> n OR EXISTS (SELECT 1 FROM account WHERE email = 'test.i037.rollback@gmail.com') THEN
    RAISE EXCEPTION 'I-037: xung đột cấp quyền để lại account/person mồ côi';
  END IF;
  RAISE NOTICE 'I-037 PASS: owner/actor/active/FK/unique/immutable/vết/rollback, hai không gian vẫn tách';
END $$;
