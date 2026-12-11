-- I-035 (tầng 1), phần đổi số và xoá tài khoản khách (ADR-156): mỗi số, mỗi Gmail, mỗi `sub` Google đứng một lần trong các
-- tài khoản khách CHƯA XOÁ; tài khoản đã xoá dời số và Gmail sang cột `deleted_*`, nhả `sub`, không sửa được nữa;
-- chủ quán ghi *đã biết* một lần cho mỗi tài khoản đã xoá.
-- Viết trước lược đồ (TKK-01, Claude Code): đỏ cho tới khi migration của TKK-01 dựng.

DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i035_customer_deletion', true); END $$;
DO $$
DECLARE k1 bigint; k2 bigint; k3 bigint; p bigint; n int;
BEGIN
  INSERT INTO person (display_name) VALUES ('test-chủ quán đã biết') RETURNING id INTO p;
  SET LOCAL ROLE shop_app;

  -- Dương: khách đổi số của chính mình (vai ghi được UPDATE cột phone).
  INSERT INTO customer_account (phone, email, display_name)
  VALUES ('0912000111', 'xoa.mot@gmail.com', 'test-khách sẽ xoá') RETURNING id INTO k1;
  UPDATE customer_account SET phone = '0912000112' WHERE id = k1;
  INSERT INTO customer_google_identity (customer_account_id, google_sub_code) VALUES (k1, '120000000000000000001');
  INSERT INTO customer_session (customer_account_id, token_hash, expires_at)
  VALUES (k1, sha256('test-i035-xoa-phien-1'), now() + interval '7 days');
  RAISE NOTICE 'I-035 dương: khách đổi số của mình';

  -- Âm: đổi sang số đang thuộc tài khoản khách chưa xoá khác.
  INSERT INTO customer_account (phone, display_name) VALUES ('0912000999', 'test-khách giữ số') RETURNING id INTO k3;
  BEGIN
    UPDATE customer_account SET phone = '0912000999' WHERE id = k1;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối đổi sang số của tài khoản khách khác';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (đổi sang số đã có chủ): %', SQLERRM;
  END;

  -- Âm: hình sai của dấu đã xoá.
  BEGIN
    UPDATE customer_account SET deleted_at = now() WHERE id = k3;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối tài khoản đã xoá còn giữ số ở cột sống';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (đã xoá còn giữ số sống): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_account SET deleted_phone = phone WHERE id = k3;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối cột deleted_phone trên tài khoản chưa xoá';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (chưa xoá mà có deleted_phone): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_account SET phone = NULL, deleted_at = now() WHERE id = k3;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối tài khoản đã xoá không còn dấu số hay Gmail nào';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (đã xoá mà không còn dấu liên lạc): %', SQLERRM;
  END;

  -- Âm: ghi *đã biết* cho tài khoản chưa xoá.
  BEGIN
    INSERT INTO deleted_customer_ack (customer_account_id, acknowledged_by_person_id) VALUES (k1, p);
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối dòng đã biết cho tài khoản chưa xoá';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (đã biết cho tài khoản chưa xoá): %', SQLERRM;
  END;

  -- Dương: xoá k1 đúng một giao dịch như ADR-156 điểm 1 · 2 · 3.
  UPDATE customer_account
     SET deleted_phone = phone, deleted_email = email, phone = NULL, email = NULL, pending_email = NULL, deleted_at = now()
   WHERE id = k1;
  UPDATE customer_google_identity SET released_at = now() WHERE customer_account_id = k1;
  UPDATE customer_session SET ended_at = now(), end_reason = 'xoa_tai_khoan' WHERE customer_account_id = k1 AND ended_at IS NULL;
  RAISE NOTICE 'I-035 dương: xoá tài khoản dời số, Gmail, nhả sub, khép phiên xoa_tai_khoan';

  -- Âm: tài khoản đã xoá không sửa được nữa, kể cả tên; mốc nhả sub ghi một lần.
  BEGIN
    UPDATE customer_account SET display_name = 'test-mở lại' WHERE id = k1;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối sửa tài khoản đã xoá';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (sửa tài khoản đã xoá): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_account SET deleted_at = NULL, phone = deleted_phone, deleted_phone = NULL, deleted_email = NULL WHERE id = k1;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối mở lại tài khoản đã xoá';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (mở lại tài khoản đã xoá): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_google_identity SET released_at = now() + interval '1 second' WHERE customer_account_id = k1;
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối ghi lại mốc nhả sub';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (mốc nhả sub ghi hai lần): %', SQLERRM;
  END;

  -- Dương: số, Gmail và sub của tài khoản đã xoá đăng ký được tài khoản mới, trống.
  INSERT INTO customer_account (phone, email, display_name)
  VALUES ('0912000112', 'xoa.mot@gmail.com', 'test-khách mới cùng số') RETURNING id INTO k2;
  INSERT INTO customer_google_identity (customer_account_id, google_sub_code) VALUES (k2, '120000000000000000001');
  RAISE NOTICE 'I-035 dương: số, Gmail, sub của tài khoản đã xoá dùng lại được';

  -- Âm: hai tài khoản chưa xoá vẫn không cùng sub.
  BEGIN
    INSERT INTO customer_google_identity (customer_account_id, google_sub_code) VALUES (k3, '120000000000000000001');
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối một sub nối hai tài khoản chưa nhả';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (một sub hai tài khoản chưa nhả): %', SQLERRM;
  END;

  -- Dương rồi âm: chủ quán ghi *đã biết* một lần; ghi lần hai, sửa dòng ⇒ từ chối.
  INSERT INTO deleted_customer_ack (customer_account_id, acknowledged_by_person_id) VALUES (k1, p);
  RAISE NOTICE 'I-035 dương: chủ quán ghi đã biết tài khoản đã xoá';
  BEGIN
    INSERT INTO deleted_customer_ack (customer_account_id, acknowledged_by_person_id) VALUES (k1, p);
    RAISE EXCEPTION 'I-035: database KHÔNG từ chối hai dòng đã biết cho một tài khoản';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'I-035 bị từ chối (đã biết hai lần): %', SQLERRM;
  END;
  BEGIN
    UPDATE deleted_customer_ack SET acknowledged_at = now() WHERE customer_account_id = k1;
    RAISE EXCEPTION 'I-035: vai ghi sửa được dòng đã biết';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'I-035 bị từ chối (vai ghi sửa dòng đã biết): %', SQLERRM;
  END;
  RESET ROLE;

  -- Vết: lần khách tự xoá để lại vết, người sửa rỗng.
  SELECT count(*) INTO n FROM record_revision
  WHERE person_id IS NULL AND target_table_code = 'customer_account' AND reason = 'test-i035_customer_deletion';
  IF n < 2 THEN
    RAISE EXCEPTION 'I-035: đổi số và xoá tài khoản không để lại đủ vết (% dòng)', n;
  END IF;
  RAISE NOTICE 'I-035 dương: đổi số và xoá để lại vết, người sửa rỗng';

  -- Kiểm ngược: bảng khách vẫn không trỏ người của quán (bảng đã biết không mang tên customer_%).
  SELECT count(*) INTO n
  FROM information_schema.referential_constraints rc
  JOIN information_schema.table_constraints src ON src.constraint_name = rc.constraint_name AND src.constraint_schema = rc.constraint_schema
  JOIN information_schema.table_constraints dst ON dst.constraint_name = rc.unique_constraint_name AND dst.constraint_schema = rc.unique_constraint_schema
  WHERE src.table_schema = 'shop' AND src.table_name LIKE 'customer\_%' AND dst.table_name IN ('person', 'counter_duty', 'account');
  IF n <> 0 THEN
    RAISE EXCEPTION 'I-035: % khoá ngoại từ bảng khách trỏ tới người của quán', n;
  END IF;
  RAISE NOTICE 'I-035 kiểm ngược: bảng khách không trỏ người của quán';
END $$;
