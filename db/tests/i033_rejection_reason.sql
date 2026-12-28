-- I-033 · I-018, phần lý do từ chối (ADR-183 điểm 10): lý do chỉ đứng ở tài khoản bị từ chối; duyệt lại thì rời dòng và còn
-- trong vết; dòng bị từ chối từ trước không có lý do vẫn hợp lệ. Viết trước lược đồ (T-583, Claude Code).
DO $$
DECLARE chu bigint; lan bigint; cu bigint; tk bigint; cho bigint; ten text; r record; n int;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-chủ từ chối', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-Lan từ chối') RETURNING id INTO lan;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'taikhoan/tu_choi', true);
  SET LOCAL ROLE shop_app;
  INSERT INTO account (phone, requested_display_name) VALUES ('0911000583', 'test-cũ') RETURNING id INTO cu;
  INSERT INTO account (phone, requested_display_name) VALUES ('0911000584', 'test-mới') RETURNING id INTO tk;
  INSERT INTO account (phone, requested_display_name) VALUES ('0911000585', 'test-chờ') RETURNING id INTO cho;

  -- Dương: bị từ chối mà không có lý do (dòng cũ); và có lý do đúng 500 chữ.
  UPDATE account SET status = 'tu_choi', decided_at = now(), decided_by_person_id = chu WHERE id = cu;
  UPDATE account SET status = 'tu_choi', decided_at = now(), decided_by_person_id = chu, rejection_reason = repeat('ữ', 500) WHERE id = tk;

  -- Âm: mỗi ca đúng tên ràng buộc.
  FOR r IN SELECT * FROM (VALUES
    ('chờ duyệt mang lý do', format('UPDATE account SET rejection_reason = ''x'' WHERE id = %s', cho), 'account_rejection_reason_status_check'),
    ('hoạt động còn giữ lý do', format('UPDATE account SET status = ''hoat_dong'', person_id = %s, role_code = ''quay'' WHERE id = %s', lan, tk), 'account_rejection_reason_status_check'),
    ('lý do chỉ có khoảng trắng', format('UPDATE account SET rejection_reason = ''   '' WHERE id = %s', cu), 'account_rejection_reason_check'),
    ('lý do 501 chữ', format('UPDATE account SET rejection_reason = repeat(''a'', 501) WHERE id = %s', cu), 'account_rejection_reason_length_check')
  ) AS v(ca, lenh, muon) LOOP
    ten := NULL;
    BEGIN
      EXECUTE r.lenh;
    EXCEPTION WHEN check_violation THEN GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    END;
    IF ten IS DISTINCT FROM r.muon THEN
      RAISE EXCEPTION 'T-583 %: muốn %, có %', r.ca, r.muon, coalesce(ten, 'không bị từ chối');
    END IF;
  END LOOP;

  -- Duyệt lại: lý do rời dòng, còn trong vết mang tên chủ quán.
  UPDATE account SET rejection_reason = 'nhầm người' WHERE id = tk;
  PERFORM set_config('shop.revision_reason', 'taikhoan/duyet', true);
  UPDATE account SET status = 'hoat_dong', person_id = lan, role_code = 'quay', rejection_reason = NULL, decided_at = now() WHERE id = tk;
  SELECT count(*) INTO n FROM record_revision WHERE target_table_code = 'account' AND target_row = tk AND person_id = chu
    AND reason = 'taikhoan/duyet' AND before_image ->> 'rejection_reason' = 'nhầm người' AND after_image ->> 'rejection_reason' IS NULL;
  IF n <> 1 THEN RAISE EXCEPTION 'T-583: lý do cũ phải còn đúng một lần trong vết duyệt lại, có %', n; END IF;
  UPDATE account SET status = 'tu_choi', rejection_reason = 'người lạ', decided_at = now(), decided_by_person_id = chu WHERE id = cho;
  RAISE NOTICE 'T-583 lý do từ chối: 2 ca dương, 4 ca âm, vết duyệt lại';
END $$;
