-- T-563 · ADR-182 điểm 6, 7 (I-028, tầng 1): khoản thưởng mang số ngày chia.
-- Lát: docs/product/2-db/47-luoc-do-thuong-chia-ngay.md.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-t563', true); END $$;

DO $$
DECLARE chu bigint; lam bigint; k bigint; so integer; ten text;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-t563 chủ', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-t563 làm') RETURNING id INTO lam;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- Khối 1: không khai thì chia 1 ngày; 366 nhận được.
  INSERT INTO holiday_bonus (worker_person_id, amount_vnd, paid_date) VALUES (lam, 1000000, '2026-12-20') RETURNING id, spread_days INTO k, so;
  IF so <> 1 THEN RAISE EXCEPTION 'T-563: mặc định phải là 1 ngày, đọc ra %', so; END IF;
  UPDATE holiday_bonus SET spread_days = 366 WHERE id = k;

  -- Khối 2: ngoài 1–366 bị từ chối đúng tên, cả lúc chèn lẫn lúc sửa.
  FOREACH so IN ARRAY ARRAY[0, -1, 367] LOOP
    ten := NULL;
    BEGIN
      UPDATE holiday_bonus SET spread_days = so WHERE id = k;
    EXCEPTION WHEN check_violation THEN GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    END;
    IF ten IS DISTINCT FROM 'holiday_bonus_spread_days_range_check' THEN
      RAISE EXCEPTION 'T-563: sửa thành % ngày — gặp %', so, coalesce(ten, 'được nhận');
    END IF;
    ten := NULL;
    BEGIN
      INSERT INTO holiday_bonus (worker_person_id, amount_vnd, paid_date, spread_days) VALUES (lam, 1, '2026-12-20', so);
    EXCEPTION WHEN check_violation THEN GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    END;
    IF ten IS DISTINCT FROM 'holiday_bonus_spread_days_range_check' THEN
      RAISE EXCEPTION 'T-563: chèn % ngày — gặp %', so, coalesce(ten, 'được nhận');
    END IF;
  END LOOP;

  -- Khối 3: lần đổi số ngày chia để lại vết (QD-52); vai ghi chỉ sửa được bốn cột.
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'holiday_bonus' AND target_row = k
       AND before_image ->> 'spread_days' = '1' AND after_image ->> 'spread_days' = '366' AND person_id = chu) <> 1 THEN
    RAISE EXCEPTION 'T-563: đổi số ngày chia không để lại đúng một vết';
  END IF;
  SELECT string_agg(a.attname::text, ',' ORDER BY a.attname::text COLLATE "C") INTO ten FROM pg_attribute a
  WHERE a.attrelid = 'holiday_bonus'::regclass AND a.attnum > 0 AND NOT a.attisdropped
    AND has_column_privilege('shop_app', a.attrelid, a.attnum, 'UPDATE');
  IF ten IS DISTINCT FROM 'amount_vnd,paid_date,spread_days,worker_person_id' THEN
    RAISE EXCEPTION 'T-563: vai ghi sửa được cột %', ten;
  END IF;
  RAISE NOTICE 'T-563 đạt: mặc định, trần 366, sáu câu sai, vết, quyền cột';
END $$;
