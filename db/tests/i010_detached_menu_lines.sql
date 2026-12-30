-- SMN-17 (ADR-190 điểm 11): gỡ thành phần, nhóm, trạm là đặt mốc rút; dòng cuối không gỡ được; gắn lại là dòng mới; mức combo theo nhóm
-- đang mang. Lát: 66-luoc-do-go-thu-gan-nham.md.
DO $$
DECLARE b bigint; c1 bigint; c2 bigint; m bigint; g bigint; o bigint; k bigint; ki bigint; n bigint; ten text;
BEGIN
  INSERT INTO person (display_name) VALUES ('test-chủ gỡ') RETURNING id INTO b;
  PERFORM set_config('shop.actor_person_id', b::text, true);
  PERFORM set_config('shop.revision_reason', 'test-gỡ', true);
  INSERT INTO menu_component (name, base_price_vnd, takes_filling) VALUES ('test-gỡ một', 100, false) RETURNING id INTO c1;
  INSERT INTO menu_component (name, base_price_vnd, takes_filling) VALUES ('test-gỡ hai', 100, false) RETURNING id INTO c2;
  INSERT INTO menu_component_station (menu_component_id, station_code) VALUES (c1, 'quay'), (c2, 'quay');
  INSERT INTO menu_item (name) VALUES ('test-món gỡ') RETURNING id INTO m;
  INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity) VALUES (m, c1, 1), (m, c2, 1);
  INSERT INTO option_group (name) VALUES ('test-nhóm gỡ') RETURNING id INTO g;
  INSERT INTO menu_option (option_group_id, name, surcharge_vnd) VALUES (g, 'test-lựa chọn gỡ', 0) RETURNING id INTO o;
  INSERT INTO menu_item_option_group (menu_item_id, option_group_id) VALUES (m, g);
  INSERT INTO menu_combo (name, price_vnd, person_id) VALUES ('test-combo gỡ', 1000, b) RETURNING id INTO k;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity) VALUES (k, m, 1) RETURNING id INTO ki;

  -- Gỡ một thành phần có vết; gắn trùng dòng đang dùng thì bị từ chối, gắn lại dòng đã rút thì được.
  UPDATE menu_item_component SET retired_at = clock_timestamp() WHERE menu_item_id = m AND menu_component_id = c1;
  SET CONSTRAINTS ALL IMMEDIATE;
  SELECT count(*) INTO n FROM record_revision r JOIN menu_item_component x ON x.id = r.target_row
  WHERE r.target_table_code = 'menu_item_component' AND x.menu_item_id = m AND r.reason = 'test-gỡ' AND r.person_id = b
    AND r.before_image ->> 'retired_at' IS NULL AND r.after_image ->> 'retired_at' IS NOT NULL;
  IF n <> 1 THEN RAISE EXCEPTION 'gỡ thành phần có % vết', n; END IF;
  BEGIN
    INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity) VALUES (m, c2, 1);
    RAISE EXCEPTION 'gắn trùng thành phần đang dùng mà không bị từ chối';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'menu_item_component_once_key' THEN RAISE EXCEPTION 'từ chối bằng %', ten; END IF;
  END;
  -- Dòng cuối cùng không gỡ được, của món lẫn của thành phần.
  BEGIN
    UPDATE menu_item_component SET retired_at = clock_timestamp() WHERE menu_item_id = m AND menu_component_id = c2;
    RAISE EXCEPTION 'món rỗng mà không bị từ chối';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'menu_item_active_component_check' THEN RAISE EXCEPTION 'từ chối bằng %', ten; END IF;
  END;
  BEGIN
    UPDATE menu_component_station SET retired_at = clock_timestamp() WHERE menu_component_id = c2;
    RAISE EXCEPTION 'thành phần hết trạm mà không bị từ chối';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'menu_component_active_station_check' THEN RAISE EXCEPTION 'từ chối bằng %', ten; END IF;
  END;
  -- Đổi hết trong một lần lưu: rút dòng cuối rồi gắn dòng mới, kiểm lúc COMMIT nên được.
  SET CONSTRAINTS ALL DEFERRED;
  UPDATE menu_item_component SET retired_at = clock_timestamp() WHERE menu_item_id = m AND menu_component_id = c2;
  INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity) VALUES (m, c1, 2);
  SET CONSTRAINTS ALL IMMEDIATE;

  -- Nhóm đã gỡ thì lựa chọn của nó không đặt mức trong combo được nữa.
  UPDATE menu_item_option_group SET retired_at = clock_timestamp() WHERE menu_item_id = m AND option_group_id = g;
  BEGIN
    INSERT INTO menu_combo_item_option_surcharge (menu_combo_item_id, menu_option_id, surcharge_vnd) VALUES (ki, o, 100);
    RAISE EXCEPTION 'đặt mức cho lựa chọn của nhóm đã gỡ mà không bị từ chối';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'menu_combo_item_option_surcharge_option_of_item_check' THEN RAISE EXCEPTION 'từ chối bằng %', ten; END IF;
  END;
  INSERT INTO menu_item_option_group (menu_item_id, option_group_id) VALUES (m, g);
  INSERT INTO menu_combo_item_option_surcharge (menu_combo_item_id, menu_option_id, surcharge_vnd) VALUES (ki, o, 100);
END $$;
