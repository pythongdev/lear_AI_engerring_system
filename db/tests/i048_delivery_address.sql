-- I-048 (tầng 1): mỗi tài khoản khách giữ tối đa 5 địa chỉ giao chưa bỏ, nhiều nhất một cái mặc định; địa chỉ đã bỏ không
-- mặc định và không bỏ lại lần hai; số người nhận ở dạng đã chuẩn hoá; tài khoản đã xoá không thêm được địa chỉ;
-- bảng chỉ trỏ tài khoản khách. Thiết kế ADR-156 điểm 8.
-- Viết trước lược đồ (TKK-01, Claude Code): đỏ cho tới khi migration của TKK-01 dựng.

DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i048_delivery_address', true); END $$;
DO $$
DECLARE k bigint; kx bigint; ks bigint; a1 bigint; a2 bigint; i int; n int;
BEGIN
  SET LOCAL ROLE shop_app;
  INSERT INTO customer_account (phone, display_name) VALUES ('0912000555', 'test-khách sổ địa chỉ') RETURNING id INTO k;

  -- Dương: năm địa chỉ, cái đầu mặc định.
  INSERT INTO customer_delivery_address (customer_account_id, label, recipient_name, recipient_phone, address, is_default)
  VALUES (k, 'Nhà', 'test-Hà', '0912000555', 'Số 1 ngõ thử, Đống Đa', true) RETURNING id INTO a1;
  INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address)
  VALUES (k, 'Con gái', '0912000556', 'Số 2 ngõ thử, Cầu Giấy') RETURNING id INTO a2;
  FOR i IN 3..5 LOOP
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address)
    VALUES (k, 'test-địa chỉ ' || i, '0912000556', 'Số ' || i || ' ngõ thử');
  END LOOP;
  RAISE NOTICE 'I-048 dương: năm địa chỉ chưa bỏ, một mặc định, tên người nhận tuỳ chọn';

  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address)
    VALUES (k, 'test-địa chỉ 6', '0912000556', 'Số 6 ngõ thử');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối địa chỉ chưa bỏ thứ sáu';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-048 bị từ chối (địa chỉ thứ sáu): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_delivery_address SET is_default = true WHERE id = a2;
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối hai địa chỉ mặc định chưa bỏ';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'I-048 bị từ chối (hai mặc định): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_delivery_address SET removed_at = now() WHERE id = a1;
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối bỏ địa chỉ mà vẫn để mặc định';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-048 bị từ chối (đã bỏ mà còn mặc định): %', SQLERRM;
  END;

  -- Dương: đổi mặc định trong một giao dịch, bỏ một địa chỉ rồi thêm được cái mới.
  UPDATE customer_delivery_address SET is_default = false WHERE id = a1;
  UPDATE customer_delivery_address SET is_default = true WHERE id = a2;
  UPDATE customer_delivery_address SET removed_at = now() WHERE id = a1;
  INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address)
  VALUES (k, 'test-thay chỗ', '0912000557', 'Số 7 ngõ thử');
  UPDATE customer_delivery_address SET address = 'Số 2B ngõ thử, Cầu Giấy' WHERE id = a2;
  RAISE NOTICE 'I-048 dương: đổi mặc định, bỏ một rồi thêm một, sửa tại chỗ';

  BEGIN
    UPDATE customer_delivery_address SET removed_at = now() + interval '1 second' WHERE id = a1;
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối ghi lại mốc bỏ';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-048 bị từ chối (bỏ hai lần): %', SQLERRM;
  END;
  BEGIN
    UPDATE customer_delivery_address SET customer_account_id = k WHERE id = a2;
    RAISE EXCEPTION 'I-048: vai ghi đổi được chủ của địa chỉ';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'I-048 bị từ chối (đổi chủ địa chỉ): %', SQLERRM;
  END;

  -- Âm: hình sai của từng ô — trên một tài khoản còn chỗ, để CHECK chứ không phải trần 5 từ chối.
  INSERT INTO customer_account (phone, display_name) VALUES ('0912000777', 'test-khách hình ô') RETURNING id INTO ks;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address) VALUES (ks, '   ', '0912000556', 'x');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối tên gợi nhớ rỗng';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-048 bị từ chối (tên gợi nhớ rỗng): %', SQLERRM; END;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address) VALUES (ks, repeat('a', 41), '0912000556', 'x');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối tên gợi nhớ dài hơn 40';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-048 bị từ chối (tên gợi nhớ quá dài): %', SQLERRM; END;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address) VALUES (ks, 'x', '+84912000556', 'x');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối số người nhận chưa chuẩn hoá';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-048 bị từ chối (số chưa chuẩn hoá): %', SQLERRM; END;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address) VALUES (ks, 'x', '0912000556', '  ');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối địa chỉ rỗng';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-048 bị từ chối (địa chỉ rỗng): %', SQLERRM; END;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address) VALUES (ks, 'x', '0912000556', repeat('a', 301));
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối địa chỉ dài hơn 300';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-048 bị từ chối (địa chỉ quá dài): %', SQLERRM; END;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_name, recipient_phone, address) VALUES (ks, 'x', repeat('a', 101), '0912000556', 'x');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối tên người nhận dài hơn 100';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'I-048 bị từ chối (tên người nhận quá dài): %', SQLERRM; END;

  -- Âm: tài khoản đã xoá không thêm được địa chỉ.
  INSERT INTO customer_account (phone, display_name) VALUES ('0912000666', 'test-khách đã xoá') RETURNING id INTO kx;
  UPDATE customer_account SET deleted_phone = phone, phone = NULL, deleted_at = now() WHERE id = kx;
  BEGIN
    INSERT INTO customer_delivery_address (customer_account_id, label, recipient_phone, address) VALUES (kx, 'Nhà', '0912000666', 'x');
    RAISE EXCEPTION 'I-048: database KHÔNG từ chối thêm địa chỉ cho tài khoản đã xoá';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'I-048 bị từ chối (tài khoản đã xoá): %', SQLERRM;
  END;
  RESET ROLE;

  -- Vết: khách tự sửa địa chỉ để lại vết, người sửa rỗng.
  SELECT count(*) INTO n FROM record_revision
  WHERE person_id IS NULL AND target_table_code = 'customer_delivery_address' AND reason = 'test-i048_delivery_address';
  IF n < 3 THEN
    RAISE EXCEPTION 'I-048: khách tự sửa địa chỉ không để lại đủ vết (% dòng)', n;
  END IF;
  RAISE NOTICE 'I-048 dương: khách tự sửa địa chỉ để lại vết, người sửa rỗng';

  -- Kiểm ngược: sổ địa chỉ chỉ trỏ tài khoản khách.
  SELECT count(*) INTO n
  FROM information_schema.referential_constraints rc
  JOIN information_schema.table_constraints src ON src.constraint_name = rc.constraint_name AND src.constraint_schema = rc.constraint_schema
  JOIN information_schema.table_constraints dst ON dst.constraint_name = rc.unique_constraint_name AND dst.constraint_schema = rc.unique_constraint_schema
  WHERE src.table_schema = 'shop' AND src.table_name = 'customer_delivery_address' AND dst.table_name <> 'customer_account';
  IF n <> 0 THEN
    RAISE EXCEPTION 'I-048: % khoá ngoại từ sổ địa chỉ trỏ ra ngoài tài khoản khách', n;
  END IF;
  RAISE NOTICE 'I-048 kiểm ngược: sổ địa chỉ chỉ trỏ tài khoản khách';
END $$;
