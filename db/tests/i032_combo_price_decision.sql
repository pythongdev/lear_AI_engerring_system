-- I-032 (SMN-15, ADR-190 điểm 9): sổ quyết giá combo chỉ thêm; hoàn tác đúng combo, đúng một lần.
-- Lát: docs/product/2-db/65-luoc-do-xem-gia-combo.md.
DO $$
DECLARE chu bigint; m bigint; a bigint; b bigint; k bigint; n integer;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-chủ quyết giá', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  INSERT INTO menu_item (name) VALUES ('test-món quyết giá') RETURNING id INTO m;
  INSERT INTO menu_combo (name, price_vnd) VALUES ('test-combo quyết giá A', 10000) RETURNING id INTO a;
  INSERT INTO menu_combo (name, price_vnd) VALUES ('test-combo quyết giá B', 10000) RETURNING id INTO b;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity) VALUES (a, m, 1), (b, m, 1);
  SET LOCAL ROLE shop_app;
  INSERT INTO menu_combo_price_decision (menu_combo_id) VALUES (a) RETURNING id INTO k;
  BEGIN
    INSERT INTO menu_combo_price_decision (menu_combo_id, undone_menu_combo_price_decision_id) VALUES (b, k);
    RAISE EXCEPTION 'I-032: hoàn tác lần giữ giá của combo khác';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  INSERT INTO menu_combo_price_decision (menu_combo_id, undone_menu_combo_price_decision_id) VALUES (a, k);
  BEGIN
    INSERT INTO menu_combo_price_decision (menu_combo_id, undone_menu_combo_price_decision_id) VALUES (a, k);
    RAISE EXCEPTION 'I-032: hoàn tác hai lần cho một lần giữ giá';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    UPDATE menu_combo_price_decision SET undone_menu_combo_price_decision_id = NULL WHERE undone_menu_combo_price_decision_id = k;
    RAISE EXCEPTION 'I-032: app sửa được sổ quyết giá';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    DELETE FROM menu_combo_price_decision WHERE id = k;
    RAISE EXCEPTION 'I-032: app xoá được sổ quyết giá';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;
  SELECT count(*) INTO n FROM menu_combo_price_decision WHERE menu_combo_id = a AND person_id = chu;
  IF n <> 2 THEN RAISE EXCEPTION 'I-032: sổ phải còn đúng hai dòng của người bấm, có %', n; END IF;
END $$;
