-- I-033 · I-035 · I-018 (tầng 1), phần Google của người làm (ADR-183 điểm 2, 4, 5): một `sub` còn hiệu lực nối đúng một tài
-- khoản và ngược lại; tự gắn chỉ vào tài khoản hoạt động của chính người ấy và để lại vết; nhả một lần; gỡ khỏi tài
-- khoản đã duyệt chỉ do chính chủ hoặc chủ quán. Viết trước lược đồ (T-566, Claude Code): đỏ cho tới khi migration `account_google_identity` dựng.

DO $$
DECLARE chu bigint; lan bigint; hoa bigint; cho1 bigint; cho2 bigint; tk_lan bigint; tk_hoa bigint; kh bigint;
        g_cho bigint; g_lan bigint; cho3 bigint; ten text; r record; n int;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-chủ Google', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-Lan Google') RETURNING id INTO lan;
  INSERT INTO person (display_name) VALUES ('test-Hoa Google') RETURNING id INTO hoa;
  -- Hai tài khoản đã có từ trước: now() đứng yên trong giao dịch nên lùi mốc tạo ngay lúc chèn.
  INSERT INTO account (phone, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id, created_at)
  VALUES ('0911000561', 'test-Lan', 'hoat_dong', lan, 'quay', now(), chu, now() - interval '3 days') RETURNING id INTO tk_lan;
  INSERT INTO account (phone, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id, created_at)
  VALUES ('0911000562', 'test-Hoa', 'hoat_dong', hoa, 'quay', now(), chu, now() - interval '3 days') RETURNING id INTO tk_hoa;
  PERFORM set_config('shop.actor_person_id', '', true);
  PERFORM set_config('shop.revision_reason', '', true);
  SET LOCAL ROLE shop_app;

  -- Dương: yêu cầu mới từ Google — tài khoản chờ duyệt, không mật khẩu, không người, không lý do; không bịa vết.
  INSERT INTO account (email, requested_display_name) VALUES ('test.google.cho1@gmail.com', 'test-chờ một') RETURNING id INTO cho1;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho1, '220000000000000000001') RETURNING id INTO g_cho;
  SELECT count(*) INTO n FROM record_revision WHERE target_table_code IN ('account', 'account_google_identity') AND target_row IN (cho1, g_cho);
  IF n <> 0 THEN RAISE EXCEPTION 'I-018: liên kết tạo cùng lúc với tài khoản để lại % vết', n; END IF;
  RAISE NOTICE 'I-033 dương: tài khoản chờ duyệt không mật khẩu có liên kết Google, không vết';

  -- Dương: cùng `sub` đứng ở bảng khách; khách nhả thì liên kết người làm còn nguyên.
  INSERT INTO customer_account (email, display_name) VALUES ('test.google.cho1@gmail.com', 'test-khách') RETURNING id INTO kh;
  INSERT INTO customer_google_identity (customer_account_id, google_sub_code) VALUES (kh, '220000000000000000001');
  PERFORM set_config('shop.revision_reason', 'test-khách xoá tài khoản', true);
  UPDATE customer_google_identity SET released_at = now() WHERE customer_account_id = kh;
  UPDATE customer_account SET deleted_at = now(), deleted_email = email, email = NULL WHERE id = kh;
  SELECT count(*) INTO n FROM account_google_identity WHERE id = g_cho AND released_at IS NULL;
  IF n <> 1 THEN RAISE EXCEPTION 'I-035: khách xoá tài khoản làm mất liên kết của người làm'; END IF;
  RAISE NOTICE 'I-035 dương: một sub ở cả hai bảng; khách xoá thì liên kết người làm còn nguyên';

  -- Âm: trùng sub, trùng tài khoản, sub rỗng, sub quá dài.
  INSERT INTO account (email, requested_display_name) VALUES ('test.google.cho2@gmail.com', 'test-chờ hai') RETURNING id INTO cho2;
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho2, '220000000000000000001');
    RAISE EXCEPTION 'I-033: database KHÔNG từ chối một sub nối hai tài khoản người làm';
  EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'I-033 bị từ chối (một sub hai tài khoản): %', SQLERRM;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho1, '220000000000000000002');
    RAISE EXCEPTION 'I-033: database KHÔNG từ chối một tài khoản nối hai sub';
  EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'I-033 bị từ chối (một tài khoản hai sub): %', SQLERRM;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho2, '  ');
    RAISE EXCEPTION 'I-033: database KHÔNG từ chối sub rỗng';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-033 bị từ chối (sub rỗng): %', SQLERRM;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho2, repeat('2', 256));
    RAISE EXCEPTION 'I-033: database KHÔNG từ chối sub quá 255 ký tự';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-033 bị từ chối (sub quá dài): %', SQLERRM;
  END;

  -- Âm: vai ghi không sửa sub, không chuyển tài khoản, không xoá, không tự đặt mốc tạo để né vết.
  BEGIN
    UPDATE account_google_identity SET google_sub_code = '220000000000000000003' WHERE id = g_cho;
    RAISE EXCEPTION 'I-033: vai ghi sửa được sub';
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'I-033 bị từ chối (sửa sub): %', SQLERRM;
  END;
  BEGIN
    UPDATE account_google_identity SET account_id = cho2 WHERE id = g_cho;
    RAISE EXCEPTION 'I-033: vai ghi chuyển được liên kết sang tài khoản khác';
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'I-033 bị từ chối (chuyển liên kết): %', SQLERRM;
  END;
  BEGIN
    DELETE FROM account_google_identity WHERE id = g_cho;
    RAISE EXCEPTION 'I-033: vai ghi xoá được liên kết';
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'I-033 bị từ chối (xoá liên kết): %', SQLERRM;
  END;
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code, created_at)
    VALUES (tk_lan, '220000000000000000004', now() - interval '3 days');
    RAISE EXCEPTION 'I-018: vai ghi tự đặt được mốc tạo để né vết';
  EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'I-018 bị từ chối (tự đặt mốc tạo): %', SQLERRM;
  END;

  -- Âm: gắn vào tài khoản đã có mà thiếu lý do, thiếu người, sai người, hay tài khoản chưa hoạt động.
  PERFORM set_config('shop.actor_person_id', lan::text, true);
  PERFORM set_config('shop.revision_reason', '', true);
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (tk_lan, '220000000000000000005');
    RAISE EXCEPTION 'I-018: gắn sau mà không khai lý do vẫn được';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-018 bị từ chối (không lý do): %', SQLERRM;
  END;
  PERFORM set_config('shop.revision_reason', 'test-tự gắn Google', true);
  FOREACH n IN ARRAY ARRAY[0, 1, 2] LOOP
    PERFORM set_config('shop.actor_person_id', (ARRAY['', hoa::text, chu::text])[n + 1], true);
    BEGIN
      INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (tk_lan, '220000000000000000005');
      RAISE EXCEPTION 'I-033: người khác (ca %) gắn được Google vào tài khoản của Lan', n;
    EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-033 bị từ chối (không phải chính chủ, ca %): %', n, SQLERRM;
    END;
  END LOOP;
  RESET ROLE;
  UPDATE account SET created_at = now() - interval '1 day' WHERE id = cho2;
  SET LOCAL ROLE shop_app;
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho2, '220000000000000000005');
    RAISE EXCEPTION 'I-033: gắn sau được vào tài khoản chưa hoạt động';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-033 bị từ chối (tài khoản chưa hoạt động): %', SQLERRM;
  END;

  -- Âm: đúng chính chủ, đủ lý do, nhưng tài khoản đang khoá. Ca trên có tài khoản chưa gắn người nên không chứng minh vế trạng thái.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  UPDATE account SET status = 'khoa' WHERE id = tk_hoa;
  PERFORM set_config('shop.actor_person_id', hoa::text, true);
  BEGIN
    INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (tk_hoa, '220000000000000000005');
    RAISE EXCEPTION 'I-033: chính chủ gắn được Google vào tài khoản đang khoá';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'account_google_identity_self_link_check' THEN RAISE EXCEPTION 'I-033: từ chối sai tên %', ten; END IF;
    RAISE NOTICE 'I-033 bị từ chối (tài khoản đang khoá, đúng chính chủ): %', SQLERRM;
  END;

  -- Dương: nhả được khỏi yêu cầu đã bị từ chối; dòng nhả mang mốc trước lúc tạo thì không.
  INSERT INTO account (email, requested_display_name) VALUES ('test.google.cho3@gmail.com', 'test-chờ ba') RETURNING id INTO cho3;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (cho3, '220000000000000000006');
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  UPDATE account SET status = 'tu_choi', decided_at = now(), decided_by_person_id = chu WHERE id = cho3;
  BEGIN
    UPDATE account_google_identity SET released_at = now() - interval '1 day' WHERE account_id = cho3;
    RAISE EXCEPTION 'I-033: mốc nhả đứng trước mốc tạo được';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-033 bị từ chối (mốc nhả trước mốc tạo): %', SQLERRM;
  END;
  UPDATE account_google_identity SET released_at = now() WHERE account_id = cho3;
  RAISE NOTICE 'I-033 dương: nhả khỏi yêu cầu đã bị từ chối';

  -- Dương: Lan lỡ bấm Google trước (sub đang ở yêu cầu chờ duyệt), rồi tự gắn: nhả ở yêu cầu thừa, gắn vào tài khoản thật.
  PERFORM set_config('shop.actor_person_id', lan::text, true);
  UPDATE account_google_identity SET released_at = now() WHERE id = g_cho;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (tk_lan, '220000000000000000001') RETURNING id INTO g_lan;
  SELECT * INTO STRICT r FROM record_revision
  WHERE target_table_code = 'account' AND target_row = tk_lan AND after_image ? 'account_google_identity';
  IF r.person_id IS DISTINCT FROM lan OR r.reason <> 'test-tự gắn Google'
     OR jsonb_array_length(r.before_image -> 'account_google_identity') <> 0
     OR NOT r.after_image -> 'account_google_identity' @> jsonb_build_array(jsonb_build_object('id', g_lan))
     OR (r.before_image - 'account_google_identity') IS DISTINCT FROM (r.after_image - 'account_google_identity') THEN
    RAISE EXCEPTION 'I-018: vết tự gắn thiếu người, lý do, bản trước hay bản sau: %', row_to_json(r);
  END IF;
  SELECT count(*) INTO n FROM record_revision
  WHERE target_table_code = 'account_google_identity' AND target_row = g_cho AND person_id = lan;
  IF n <> 1 THEN RAISE EXCEPTION 'I-018: lần nhả để lại % vết, cần đúng 1', n; END IF;
  RAISE NOTICE 'I-033 dương: nhả khỏi yêu cầu thừa rồi tự gắn, đủ vết mang đúng người';

  -- Âm: mốc nhả ghi một lần.
  BEGIN
    UPDATE account_google_identity SET released_at = NULL WHERE id = g_cho;
    RAISE EXCEPTION 'I-033: dòng đã nhả sống lại được';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-033 bị từ chối (sửa mốc nhả): %', SQLERRM;
  END;
  -- Gỡ khỏi tài khoản đã duyệt (U-157): còn mật khẩu thì chính chủ hoặc chủ quán gỡ được; người khác và lối vào cuối cùng thì không.
  BEGIN
    UPDATE account_google_identity SET released_at = now() WHERE id = g_lan;
    RAISE EXCEPTION 'I-033: gỡ được lối vào duy nhất của tài khoản';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'account_google_identity_release_last_way_check' THEN RAISE EXCEPTION 'I-033: từ chối sai tên %', ten; END IF;
    RAISE NOTICE 'I-033 bị từ chối (gỡ lối vào cuối): %', SQLERRM;
  END;
  INSERT INTO account_password (account_id, password_hash) VALUES (tk_lan, '$argon2id$test');
  FOREACH n IN ARRAY ARRAY[1, 2] LOOP
    PERFORM set_config('shop.actor_person_id', (ARRAY['', hoa::text])[n], true);
    BEGIN
      UPDATE account_google_identity SET released_at = now() WHERE id = g_lan;
      RAISE EXCEPTION 'I-033: người khác (ca %) gỡ được Google của Lan', n;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'account_google_identity_release_person_check' THEN RAISE EXCEPTION 'I-033: từ chối sai tên %', ten; END IF;
      RAISE NOTICE 'I-033 bị từ chối (người khác gỡ, ca %): %', n, SQLERRM;
    END;
  END LOOP;
  PERFORM set_config('shop.actor_person_id', lan::text, true);
  UPDATE account_google_identity SET released_at = now() WHERE id = g_lan;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (tk_lan, '220000000000000000007') RETURNING id INTO g_lan;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  UPDATE account SET status = 'khoa' WHERE id = tk_lan;
  PERFORM set_config('shop.actor_person_id', hoa::text, true);
  BEGIN
    UPDATE account_google_identity SET released_at = now() WHERE id = g_lan;
    RAISE EXCEPTION 'I-033: người khác gỡ được Google khỏi tài khoản đang khoá';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'account_google_identity_release_person_check' THEN RAISE EXCEPTION 'I-033: từ chối sai tên %', ten; END IF;
    RAISE NOTICE 'I-033 bị từ chối (người khác gỡ khỏi tài khoản khoá): %', SQLERRM;
  END;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  UPDATE account_google_identity SET released_at = now() WHERE id = g_lan;
  SELECT count(*) INTO n FROM record_revision
  WHERE target_table_code = 'account_google_identity' AND target_row = g_lan AND person_id = chu;
  IF n <> 1 THEN RAISE EXCEPTION 'I-018: chủ quán gỡ Google để lại % vết, cần đúng 1', n; END IF;
  RAISE NOTICE 'I-033 dương: chính chủ gỡ rồi gắn Google khác; chủ quán gỡ khỏi tài khoản đang khoá, có vết';
  RESET ROLE;

  -- Kiểm ngược: bảng này không trỏ tới bảng khách nào (vòng đời của khách không chạm liên kết người làm).
  SELECT count(*) INTO n FROM pg_constraint c JOIN pg_class d ON d.oid = c.confrelid
  WHERE c.contype = 'f' AND c.conrelid = 'account_google_identity'::regclass AND d.relname LIKE 'customer\_%';
  IF n <> 0 THEN RAISE EXCEPTION 'I-035: account_google_identity có % khoá ngoại tới bảng khách', n; END IF;
END $$;
