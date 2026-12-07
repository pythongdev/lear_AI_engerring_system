-- TQ-03 / ADR-149 điểm 7: số ngày muốn đủ của từng thứ trong sổ (U-127 — "Mỗi thứ một số, mặc định 3").
-- Viết trước migration (Claude Code, 2026-12-01): đỏ vì undefined_column cho tới khi cột có.
-- Cột supply_item.target_days integer NULL; NULL = mặc định 3 do backend áp, database không cất số 3.
-- Tên Claude chốt: supply_item_target_days_positive_check (target_days > 0).
-- Quyền vai shop_app: UPDATE (target_days) trên supply_item. Vết: trigger supply_item_record_revision_trg sẵn có (I-018).
DO $$
DECLARE item bigint; actor bigint; v int; rejected_name text; kieu text; rong text;
BEGIN
  PERFORM target_days FROM supply_item LIMIT 1;
  SELECT data_type, is_nullable INTO kieu, rong FROM information_schema.columns
  WHERE table_schema = 'shop' AND table_name = 'supply_item' AND column_name = 'target_days';
  IF kieu IS DISTINCT FROM 'integer' OR rong IS DISTINCT FROM 'YES' THEN
    RAISE EXCEPTION 'TQ-03: target_days phải là integer cho phép NULL, đang %/%', kieu, rong;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'shop' AND table_name = 'supply_item'
             AND column_name = 'target_days' AND column_default IS NOT NULL) THEN
    RAISE EXCEPTION 'TQ-03: target_days không mang DEFAULT — mặc định 3 ở backend (ADR-149 điểm 7)';
  END IF;

  INSERT INTO person(display_name, is_owner) VALUES ('test-tq03-chủ', true) RETURNING id INTO actor;
  PERFORM set_config('shop.actor_person_id', actor::text, true);
  PERFORM set_config('shop.revision_reason', 'test-tq03 số ngày muốn đủ', true);
  INSERT INTO supply_item(name) VALUES ('test-tq03 thứ') RETURNING id INTO item;
  IF (SELECT target_days FROM supply_item WHERE id = item) IS NOT NULL THEN
    RAISE EXCEPTION 'TQ-03: thứ mới phải chưa đặt số ngày (NULL)';
  END IF;

  FOREACH v IN ARRAY ARRAY[0, -1, -30] LOOP
    BEGIN
      UPDATE supply_item SET target_days = v WHERE id = item;
      RAISE EXCEPTION 'TQ-03: nhận số ngày không dương %', v;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
      IF rejected_name <> 'supply_item_target_days_positive_check' THEN RAISE; END IF;
    END;
  END LOOP;

  -- Vai ứng dụng sửa được đúng cột này; đặt rồi đặt lại về mặc định (NULL).
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE supply_item SET target_days = 7 WHERE id = item;
    UPDATE supply_item SET target_days = NULL WHERE id = item;
    UPDATE supply_item SET target_days = 1 WHERE id = item;
    RESET ROLE;
  END;
  IF (SELECT target_days FROM supply_item WHERE id = item) <> 1 THEN
    RAISE EXCEPTION 'TQ-03: không giữ đúng số ngày đã đặt';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'supply_item'
      AND target_row = item AND person_id = actor
      AND before_image->'target_days' = 'null'::jsonb AND after_image->>'target_days' = '7') THEN
    RAISE EXCEPTION 'TQ-03: đặt số ngày không có vết người đặt và bản trước/sau (I-018)';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'supply_item'
      AND target_row = item AND before_image->>'target_days' = '7' AND after_image->'target_days' = 'null'::jsonb) THEN
    RAISE EXCEPTION 'TQ-03: đặt lại về mặc định không có vết';
  END IF;
  RAISE NOTICE 'TQ-03 số ngày muốn đủ: NULL khi chưa đặt; từ chối 0/âm; shop_app sửa được; có vết trước/sau';
END $$;
