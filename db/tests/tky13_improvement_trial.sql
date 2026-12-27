-- TKY-13 / ADR-186 điểm 9: sổ bài học của chủ quán.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-tky13_improvement_trial', true); END $$;
DO $$
DECLARE chu bigint; mon bigint; viec bigint; ten text; x record; so_vet bigint;
  dau text := '11111111-1111-4111-8111-11111111111';
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-tky13 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO menu_item (name) VALUES ('test-tky13 giò') RETURNING id INTO mon;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- 1. Thêm qua vai ghi: người của phiên, ngày bắt đầu là ngày Việt Nam lúc ghi, chưa ẩn.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO improvement_trial (body, metric_code, submission_code) VALUES ('Gói nước chấm trước', 'peak_wait', dau || '1') RETURNING id INTO viec;
    INSERT INTO improvement_trial (body, metric_code, menu_item_id, fix_code, submission_code) VALUES ('Hỏi khách quen', 'dish_quantity', mon, 'dish_down', dau || '2');
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM improvement_trial WHERE id = viec AND created_by_person_id = chu AND hidden_at IS NULL
                   AND start_date = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date) THEN
    RAISE EXCEPTION 'TKY-13: việc thử không mang người của phiên hoặc ngày lúc ghi';
  END IF;

  -- 2. Mỗi cách ghi sai bị đúng một ràng buộc từ chối.
  FOR x IN SELECT * FROM (VALUES
    ('improvement_trial_body_check', format('(body, metric_code, submission_code) VALUES (%L, ''revenue'', %L)', '   ', dau || '3')),
    ('improvement_trial_body_check', format('(body, metric_code, submission_code) VALUES (%L, ''revenue'', %L)', repeat('á', 501), dau || '3')),
    ('improvement_trial_start_date_of_created_at_check', format('(body, metric_code, submission_code, start_date) VALUES (''a'', ''revenue'', %L, (now() AT TIME ZONE ''Asia/Ho_Chi_Minh'')::date - 1)', dau || '3')),
    ('improvement_trial_metric_check', format('(body, metric_code, submission_code) VALUES (''a'', ''may_man'', %L)', dau || '3')),
    ('improvement_trial_dish_check', format('(body, metric_code, submission_code) VALUES (''a'', ''dish_quantity'', %L)', dau || '3')),
    ('improvement_trial_dish_check', format('(body, metric_code, menu_item_id, submission_code) VALUES (''a'', ''revenue'', %s, %L)', mon, dau || '3')),
    ('improvement_trial_fix_check', format('(body, metric_code, fix_code, submission_code) VALUES (''a'', ''revenue'', ''khac'', %L)', dau || '3')),
    ('improvement_trial_submission_code_check', '(body, metric_code, submission_code) VALUES (''a'', ''revenue'', ''khong-phai-uuid'')'),
    ('improvement_trial_submission_code_key', format('(body, metric_code, submission_code) VALUES (''a'', ''revenue'', %L)', dau || '1'))
  ) AS v(rang_buoc, sau) LOOP
    BEGIN
      EXECUTE 'INSERT INTO improvement_trial ' || x.sau;
      RAISE EXCEPTION 'TKY-13: nhận dòng sai (%)', x.sau;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 3. Cặp ẩn đi cùng nhau, không trước lúc ghi.
  FOR x IN SELECT * FROM (VALUES
    ('improvement_trial_hidden_pair_check', 'hidden_at = now()'),
    ('improvement_trial_hidden_after_created_check', format('hidden_at = created_at - interval ''1 minute'', hidden_by_person_id = %s', chu))
  ) AS v(rang_buoc, sau) LOOP
    BEGIN
      EXECUTE format('UPDATE improvement_trial SET %s WHERE id = %s', x.sau, viec);
      RAISE EXCEPTION 'TKY-13: nhận cặp ẩn sai (%)', x.sau;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 4. Ẩn qua vai ghi để lại đúng một vết.
  SELECT count(*) INTO so_vet FROM record_revision WHERE target_table_code = 'improvement_trial' AND target_row = viec;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE improvement_trial SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = viec;
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'improvement_trial' AND target_row = viec) <> so_vet + 1 THEN
    RAISE EXCEPTION 'TKY-13: ẩn không để lại đúng một vết';
  END IF;

  -- 5. Vai ghi không sửa việc, số đo hay ngày bắt đầu; không xoá.
  FOREACH ten IN ARRAY ARRAY['body', 'start_date', 'metric_code', 'menu_item_id', 'menu_combo_id', 'fix_code', 'submission_code', 'created_by_person_id', 'created_at'] LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE format('UPDATE improvement_trial SET %1$I = %1$I WHERE id = $1', ten) USING viec;
      RAISE EXCEPTION 'TKY-13: vai ghi sửa được cột (%)', ten;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
  BEGIN
    SET LOCAL ROLE shop_app;
    DELETE FROM improvement_trial WHERE id = viec;
    RAISE EXCEPTION 'TKY-13: vai ghi xoá được việc thử';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
END $$;
