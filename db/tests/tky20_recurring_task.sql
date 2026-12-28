-- TKY-20 / ADR-187 điểm 6: việc định kỳ và những lần đã làm.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-tky20_recurring_task', true); END $$;
DO $$
DECLARE chu bigint; viec bigint; lan bigint; ten text; x record; nay date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
BEGIN
  -- 1. Lược đồ mới không mang sẵn việc nào.
  IF EXISTS (SELECT 1 FROM recurring_task) THEN RAISE EXCEPTION 'TKY-20: có việc định kỳ mà không ai ghi'; END IF;
  INSERT INTO person (display_name, is_owner) VALUES ('test-tky20 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- 2. Thêm và đánh dấu qua vai ghi mang người của phiên.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO recurring_task (name, interval_days) VALUES ('test-Rửa nồi', 14) RETURNING id INTO viec;
    INSERT INTO recurring_task_completion (recurring_task_id, done_date) VALUES (viec, nay) RETURNING id INTO lan;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM recurring_task t JOIN recurring_task_completion c ON c.recurring_task_id = t.id
                 WHERE t.id = viec AND t.created_by_person_id = chu AND c.created_by_person_id = chu) THEN
    RAISE EXCEPTION 'TKY-20: việc hoặc lần làm không mang người của phiên';
  END IF;

  -- 3. Mỗi cách ghi sai bị đúng một ràng buộc từ chối.
  FOR x IN SELECT * FROM (VALUES
    ('recurring_task_name_check', 'recurring_task (name, interval_days) VALUES (''   '', 7)'),
    ('recurring_task_name_check', format('recurring_task (name, interval_days) VALUES (%L, 7)', repeat('á', 101))),
    ('recurring_task_interval_check', 'recurring_task (name, interval_days) VALUES (''a'', 0)'),
    ('recurring_task_interval_check', 'recurring_task (name, interval_days) VALUES (''a'', 3661)'),
    ('recurring_task_name_key', 'recurring_task (name, interval_days) VALUES (''test-Rửa nồi'', 7)'),
    ('recurring_task_completion_not_future_check', format('recurring_task_completion (recurring_task_id, done_date) VALUES (%s, %L)', viec, nay + 1)),
    ('recurring_task_completion_one_a_day_key', format('recurring_task_completion (recurring_task_id, done_date) VALUES (%s, %L)', viec, nay)),
    ('recurring_task_completion_task_fkey', format('recurring_task_completion (recurring_task_id, done_date) VALUES (0, %L)', nay))
  ) AS v(rang_buoc, sau) LOOP
    BEGIN
      EXECUTE 'INSERT INTO ' || x.sau;
      SET CONSTRAINTS ALL IMMEDIATE;
      RAISE EXCEPTION 'TKY-20: nhận dòng sai (%)', x.sau;
    EXCEPTION WHEN check_violation OR unique_violation OR foreign_key_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 4. Cặp ẩn, cặp bỏ đánh dấu đi cùng nhau.
  FOR x IN SELECT * FROM (VALUES
    ('recurring_task_hidden_pair_check', format('recurring_task SET hidden_at = now() WHERE id = %s', viec)),
    ('recurring_task_hidden_after_created_check', format('recurring_task SET hidden_at = created_at - interval ''1 minute'', hidden_by_person_id = %s WHERE id = %s', chu, viec)),
    ('recurring_task_completion_voided_pair_check', format('recurring_task_completion SET voided_at = now() WHERE id = %s', lan)),
    ('recurring_task_completion_voided_after_created_check', format('recurring_task_completion SET voided_at = created_at - interval ''1 minute'', voided_by_person_id = %s WHERE id = %s', chu, lan))
  ) AS v(rang_buoc, sau) LOOP
    BEGIN
      EXECUTE 'UPDATE ' || x.sau;
      RAISE EXCEPTION 'TKY-20: nhận cặp sai (%)', x.sau;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 5. Bỏ đánh dấu rồi đánh dấu lại cùng ngày được; ẩn rồi thêm lại cùng tên được. Mỗi lần sửa một vết.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE recurring_task_completion SET voided_at = now(), voided_by_person_id = actor_person_id() WHERE id = lan;
    INSERT INTO recurring_task_completion (recurring_task_id, done_date) VALUES (viec, nay);
    UPDATE recurring_task SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = viec;
    INSERT INTO recurring_task (name, interval_days) VALUES ('test-Rửa nồi', 7);
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE (target_table_code, target_row) IN (('recurring_task', viec), ('recurring_task_completion', lan))) <> 2 THEN
    RAISE EXCEPTION 'TKY-20: ẩn hoặc bỏ đánh dấu không để lại đúng một vết mỗi lần';
  END IF;

  -- 6. Vai ghi không sửa ngày đã làm, không xoá.
  FOR x IN SELECT * FROM (VALUES ('UPDATE recurring_task_completion SET done_date = done_date'), ('UPDATE recurring_task SET created_at = created_at'),
    ('DELETE FROM recurring_task_completion'), ('DELETE FROM recurring_task')) AS v(cau) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE x.cau;
      RAISE EXCEPTION 'TKY-20: vai ghi làm được (%)', x.cau;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
END $$;
