-- TQ3-20 · ADR-182 điểm 5–7 (I-029, tầng 1): loại trả theo tháng, tháng hoá đơn, số ngày chia.
-- Lát: docs/product/2-db/46-luoc-do-khoan-thang-chia-ngay.md.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-tq320', true); END $$;

DO $$
DECLARE chu bigint; dien bigint; bot bigint; k bigint; kho bigint; r record; ca record; ten text;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-tq320 chủ', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- Khối 1: mặc định là chưa ai nói gì — cờ tắt, tháng rỗng, chia 1 ngày.
  INSERT INTO expense_category (name, paid_from_till) VALUES ('test-tq320 điện', true) RETURNING id INTO dien;
  INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('test-tq320 bột', false, true) RETURNING id INTO bot;
  INSERT INTO expense (expense_category_id, amount_vnd, paid_date) VALUES (dien, 900000, '2026-12-05') RETURNING id INTO k;
  INSERT INTO expense (expense_category_id, amount_vnd, paid_date) VALUES (bot, 500000, '2026-12-05') RETURNING id INTO kho;
  SELECT c.billed_monthly, e.bill_month, e.spread_days INTO r
    FROM expense e JOIN expense_category c ON c.id = e.expense_category_id WHERE e.id = k;
  IF r.billed_monthly OR r.bill_month IS NOT NULL OR r.spread_days <> 1 THEN
    RAISE EXCEPTION 'TQ3-20: mặc định phải là cờ tắt, tháng rỗng, chia 1 ngày; đọc ra %', r;
  END IF;

  -- Khối 2: bật cờ không đụng khoản cũ; hoá đơn tháng trước trả trong tháng này ghi được.
  UPDATE expense_category SET billed_monthly = true WHERE id = dien;
  IF (SELECT bill_month FROM expense WHERE id = k) IS NOT NULL THEN
    RAISE EXCEPTION 'TQ3-20: bật cờ đã đoán tháng cho khoản cũ';
  END IF;
  UPDATE expense SET bill_month = '2026-11-01' WHERE id = k;
  UPDATE expense SET bill_month = NULL, spread_days = 366 WHERE id = k;
  UPDATE expense SET spread_days = 1 WHERE id = k;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'expense' AND target_row = k) <> 3
     OR (SELECT count(*) FROM record_revision WHERE target_table_code = 'expense_category' AND target_row = dien
          AND before_image ->> 'billed_monthly' = 'false' AND after_image ->> 'billed_monthly' = 'true') <> 1 THEN
    RAISE EXCEPTION 'TQ3-20: đổi cờ, tháng hay số ngày chia không để lại vết (QD-52)';
  END IF;

  -- Khối 3: từng câu sai bị từ chối đúng tên ràng buộc.
  FOR ca IN SELECT * FROM (VALUES
    ('tháng không phải mùng 1', format('UPDATE expense SET bill_month = %L WHERE id = %s', '2026-11-02', k), 'expense_bill_month_first_day_check'),
    ('chia 0 ngày', format('UPDATE expense SET spread_days = 0 WHERE id = %s', k), 'expense_spread_days_range_check'),
    ('chia 367 ngày', format('UPDATE expense SET spread_days = 367 WHERE id = %s', k), 'expense_spread_days_range_check'),
    ('vừa tháng vừa chia ngày', format('UPDATE expense SET bill_month = %L, spread_days = 2 WHERE id = %s', '2026-11-01', k), 'expense_month_or_spread_check'),
    ('loại theo dõi lượng trả theo tháng', format('UPDATE expense_category SET billed_monthly = true WHERE id = %s', bot), 'expense_category_monthly_not_supply_check'),
    ('mua thứ theo dõi lượng mà chia ngày', format('UPDATE expense SET spread_days = 3 WHERE id = %s', kho), 'expense_allocation_category_check'),
    ('mua thứ theo dõi lượng mà mang tháng', format('UPDATE expense SET bill_month = %L WHERE id = %s', '2026-11-01', kho), 'expense_allocation_category_check'),
    ('chèn khoản chia ngày của thứ theo dõi lượng', format('INSERT INTO expense (expense_category_id, amount_vnd, paid_date, spread_days) VALUES (%s, 1, %L, 2)', bot, '2026-12-05'), 'expense_allocation_category_check')
  ) AS v(viec, cau, rang_buoc) LOOP
    ten := NULL;
    BEGIN
      EXECUTE ca.cau;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    END;
    IF ten IS DISTINCT FROM ca.rang_buoc THEN
      RAISE EXCEPTION 'TQ3-20: % — chờ %, gặp %', ca.viec, ca.rang_buoc, coalesce(ten, 'được nhận');
    END IF;
  END LOOP;
  -- Khoản đang chia ngày cũng không chuyển sang loại theo dõi lượng được.
  UPDATE expense SET spread_days = 2 WHERE id = k;
  ten := NULL;
  BEGIN
    UPDATE expense SET expense_category_id = bot WHERE id = k;
  EXCEPTION WHEN check_violation THEN GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
  END;
  IF ten IS DISTINCT FROM 'expense_allocation_category_check' THEN
    RAISE EXCEPTION 'TQ3-20: chuyển khoản chia ngày sang loại theo dõi lượng — gặp %', coalesce(ten, 'được nhận');
  END IF;

  -- Khối 4: vai ghi chạm đúng ba cột mới; cờ theo dõi lượng và nguồn tiền vẫn khoá.
  IF NOT has_column_privilege('shop_app', 'expense_category', 'billed_monthly', 'UPDATE')
     OR NOT has_column_privilege('shop_app', 'expense', 'bill_month', 'UPDATE')
     OR NOT has_column_privilege('shop_app', 'expense', 'spread_days', 'UPDATE')
     OR has_column_privilege('shop_app', 'expense_category', 'tracks_supply', 'UPDATE')
     OR has_column_privilege('shop_app', 'expense_category', 'paid_from_till', 'UPDATE')
     OR has_column_privilege('shop_app', 'expense', 'person_id', 'UPDATE') THEN
    RAISE EXCEPTION 'TQ3-20: quyền theo cột của vai ghi sai';
  END IF;
  RAISE NOTICE 'TQ3-20 đạt: mặc định, vết, tám câu sai, chuyển loại, quyền cột';
END $$;
