-- NV-04 / ADR-150 điểm 3–4: đánh giá của chủ quán theo kỳ và sổ ghi chú (lời chủ repo 2026-12-03, đóng U-130).
-- Viết trước migration (Claude Code, 2026-12-04): đỏ vì undefined_table cho tới khi hai bảng có.
-- Tên Claude chốt (migration phải dùng đúng):
--   staff_review_period_code_check      period_code IN ('day','week','month')
--   staff_review_period_start_check     week ⇒ thứ Hai (isodow 1); month ⇒ mùng 1
--   staff_review_rating_code_check      rating_code IN ('good','ok','needs_work')
--   staff_review_remark_check           remark NULL hoặc không trắng
--   staff_review_hidden_by_iff_hidden_check
--   staff_review_one_live_per_worker_period_key  (chỉ mục duy nhất, WHERE hidden_at IS NULL)
--   staff_note_body_check               body không trắng
--   staff_note_hidden_by_iff_hidden_check
-- Vai ghi: staff_review UPDATE (rating_code, remark, hidden_at, hidden_by_person_id); staff_note UPDATE (hidden_at,
-- hidden_by_person_id) — không sửa nội dung ghi chú, không đổi người hay kỳ. Vết: trigger record_revision_capture (QD-52).
DO $$
DECLARE owner_id bigint; worker bigint; r1 bigint; r2 bigint; n1 bigint; rejected_name text; bad record;
BEGIN
  INSERT INTO person(display_name, is_owner) VALUES ('test-nv04-chủ', true) RETURNING id INTO owner_id;
  INSERT INTO person(display_name) VALUES ('test-nv04-người') RETURNING id INTO worker;
  PERFORM set_config('shop.actor_person_id', owner_id::text, true);
  PERFORM set_config('shop.revision_reason', 'test-nv04', true);

  -- Mỗi dòng sai phải bị đúng ràng buộc của nó từ chối.
  FOR bad IN SELECT * FROM (VALUES
      ('year',  DATE '2026-11-02', 'good',  NULL::text, 'staff_review_period_code_check'),
      ('week',  DATE '2026-11-03', 'good',  NULL,       'staff_review_period_start_check'),
      ('month', DATE '2026-11-02', 'good',  NULL,       'staff_review_period_start_check'),
      ('day',   DATE '2026-11-03', 'great', NULL,       'staff_review_rating_code_check'),
      ('day',   DATE '2026-11-03', 'ok',    '   ',      'staff_review_remark_check')
    ) AS t(p, d, r, m, ten) LOOP
    BEGIN
      INSERT INTO staff_review(worker_person_id, period_code, period_start_date, rating_code, remark)
        VALUES (worker, bad.p, bad.d, bad.r, bad.m);
      RAISE EXCEPTION 'NV-04: nhận đánh giá sai % % % %', bad.p, bad.d, bad.r, bad.m;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
      IF rejected_name <> bad.ten THEN
        RAISE EXCEPTION 'NV-04: % bị % từ chối, cần %', bad.p, rejected_name, bad.ten;
      END IF;
    END;
  END LOOP;

  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO staff_review(worker_person_id, period_code, period_start_date, rating_code)
      VALUES (worker, 'week', DATE '2026-11-02', 'good') RETURNING id INTO r1;
    -- Ba loại kỳ độc lập: ngày trong tuần ấy và tháng ấy đều có đánh giá riêng.
    INSERT INTO staff_review(worker_person_id, period_code, period_start_date, rating_code, remark)
      VALUES (worker, 'day', DATE '2026-11-03', 'needs_work', 'Ra món chậm giờ cao điểm');
    INSERT INTO staff_review(worker_person_id, period_code, period_start_date, rating_code)
      VALUES (worker, 'month', DATE '2026-11-01', 'ok');
    RESET ROLE;
  END;

  -- Một đánh giá sống mỗi người mỗi kỳ.
  BEGIN
    INSERT INTO staff_review(worker_person_id, period_code, period_start_date, rating_code)
      VALUES (worker, 'week', DATE '2026-11-02', 'ok');
    RAISE EXCEPTION 'NV-04: nhận hai đánh giá sống cho cùng một tuần';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
    IF rejected_name <> 'staff_review_one_live_per_worker_period_key' THEN RAISE; END IF;
  END;

  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE staff_review SET rating_code = 'ok', remark = 'Đổi ý sau họp tuần' WHERE id = r1;
    UPDATE staff_review SET hidden_at = now(), hidden_by_person_id = owner_id WHERE id = r1;
    -- Ẩn rồi thì viết lại cho kỳ ấy được.
    INSERT INTO staff_review(worker_person_id, period_code, period_start_date, rating_code)
      VALUES (worker, 'week', DATE '2026-11-02', 'good') RETURNING id INTO r2;
    RESET ROLE;
  END;

  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE staff_review SET period_start_date = DATE '2026-11-09' WHERE id = r2;
    RAISE EXCEPTION 'NV-04: vai ghi đổi được kỳ của đánh giá';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE staff_review SET hidden_at = now() WHERE id = r2;
    RAISE EXCEPTION 'NV-04: ẩn không người ẩn';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
    IF rejected_name <> 'staff_review_hidden_by_iff_hidden_check' THEN RAISE; END IF;
  END;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'staff_review' AND target_row = r1
      AND before_image->>'rating_code' = 'good' AND after_image->>'rating_code' = 'ok') THEN
    RAISE EXCEPTION 'NV-04: sửa đánh giá không có vết bản trước/sau (QD-52)';
  END IF;

  -- Sổ ghi chú: thêm, ẩn; không sửa nội dung.
  BEGIN
    INSERT INTO staff_note(worker_person_id, body) VALUES (worker, '  ');
    RAISE EXCEPTION 'NV-04: nhận ghi chú trắng';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
    IF rejected_name <> 'staff_note_body_check' THEN RAISE; END IF;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO staff_note(worker_person_id, body) VALUES (worker, 'Xin về sớm thứ Sáu') RETURNING id INTO n1;
    UPDATE staff_note SET hidden_at = now(), hidden_by_person_id = owner_id WHERE id = n1;
    RESET ROLE;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE staff_note SET body = 'sửa lén' WHERE id = n1;
    RAISE EXCEPTION 'NV-04: vai ghi sửa được nội dung ghi chú';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE staff_note SET hidden_by_person_id = NULL WHERE id = n1;
    RAISE EXCEPTION 'NV-04: ghi chú ẩn mất người ẩn';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
    IF rejected_name <> 'staff_note_hidden_by_iff_hidden_check' THEN RAISE; END IF;
  END;
  IF (SELECT person_id FROM staff_note WHERE id = n1) <> owner_id THEN
    RAISE EXCEPTION 'NV-04: ghi chú không mang người viết từ actor_person_id()';
  END IF;
  RAISE NOTICE 'NV-04 đánh giá và ghi chú: ràng buộc đúng tên; một đánh giá sống mỗi kỳ; ẩn thay xoá; có vết';
END $$;
