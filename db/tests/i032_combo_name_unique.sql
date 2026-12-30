-- I-032 (SMN-13, ADR-190 điểm 7): hai combo còn hiện không trùng tên; combo đã ẩn không giữ chỗ cho tên.
DO $$
DECLARE chu bigint; m bigint; c bigint; d bigint;
BEGIN
  PERFORM set_config('shop.revision_reason', 'test tên combo', true);
  INSERT INTO person (display_name, is_owner) VALUES ('test-chủ tên combo', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  INSERT INTO menu_item (name) VALUES ('test-món tên combo') RETURNING id INTO m;
  INSERT INTO menu_combo (name, price_vnd) VALUES ('test-combo một tên', 10000) RETURNING id INTO c;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity) VALUES (c, m, 1);
  BEGIN
    INSERT INTO menu_combo (name, price_vnd) VALUES ('test-combo một tên', 20000);
    RAISE EXCEPTION 'I-032: cho hai combo còn hiện trùng tên';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  UPDATE menu_combo SET hidden_at = now(), hidden_by_person_id = chu WHERE id = c;
  INSERT INTO menu_combo (name, price_vnd) VALUES ('test-combo một tên', 20000) RETURNING id INTO d;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity) VALUES (d, m, 1);
  BEGIN
    UPDATE menu_combo SET hidden_at = NULL, hidden_by_person_id = NULL WHERE id = c;
    RAISE EXCEPTION 'I-032: hiện lại combo trùng tên cái đang hiện';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END $$;
