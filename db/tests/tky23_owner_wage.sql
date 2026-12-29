-- TKY-23 / ADR-187 điểm 2: cờ công của chủ quán trên loại chi.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-tky23_owner_wage', true); END $$;
DO $$
DECLARE chu bigint; rieng bigint; ket bigint; hang bigint; ten text; x record;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-tky23 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  INSERT INTO expense_category (name, paid_from_till) VALUES ('test-tky23 công chủ quán', false) RETURNING id INTO rieng;
  INSERT INTO expense_category (name, paid_from_till) VALUES ('test-tky23 từ két', true) RETURNING id INTO ket;
  INSERT INTO expense_category (name, paid_from_till, tracks_supply) VALUES ('test-tky23 nguyên liệu', false, true) RETURNING id INTO hang;
  IF (SELECT owner_wage FROM expense_category WHERE id = rieng) THEN RAISE EXCEPTION 'TKY-23: cờ mặc định phải tắt'; END IF;

  -- 1. Vai ghi bật được, có đúng một vết.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE expense_category SET owner_wage = true WHERE id = rieng;
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'expense_category' AND target_row = rieng
        AND before_image ->> 'owner_wage' = 'false' AND after_image ->> 'owner_wage' = 'true') <> 1 THEN
    RAISE EXCEPTION 'TKY-23: bật cờ không để lại đúng một vết';
  END IF;

  -- 2. Loại trả từ két và loại theo dõi lượng không mang cờ được.
  FOR x IN SELECT * FROM (VALUES (ket, 'expense_category_owner_wage_not_from_till_check'), (hang, 'expense_category_owner_wage_not_supply_check')) AS v(id, rang_buoc) LOOP
    BEGIN
      UPDATE expense_category SET owner_wage = true WHERE id = x.id;
      RAISE EXCEPTION 'TKY-23: nhận cờ sai (%)', x.rang_buoc;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;
END $$;
