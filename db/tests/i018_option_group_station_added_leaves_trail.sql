-- I-018 cho lần gắn thêm nhóm lựa chọn vào món đã có, và thêm trạm vào thành phần đã có (SMN-01, ADR-190 điểm 2). Khai lý do ⇒ một vết
-- trên bản ghi cha; không khai ⇒ từ chối; gắn cùng lúc tạo ⇒ không vết. Lát: 59-luoc-do-vet-gan-nhom-tram.md.
DO $$
DECLARE b bigint; c bigint; m bigint; g1 bigint; g2 bigint; n bigint; r record;
BEGIN
  INSERT INTO person (display_name) VALUES ('test-chủ gắn nhóm') RETURNING id INTO b;
  PERFORM set_config('shop.actor_person_id', b::text, true);
  PERFORM set_config('shop.revision_reason', 'test-tạo mới', true);
  INSERT INTO menu_component (name, base_price_vnd, takes_filling) VALUES ('test-bánh gắn trạm', 100, true) RETURNING id INTO c;
  INSERT INTO menu_item (name) VALUES ('test-món gắn nhóm') RETURNING id INTO m;
  INSERT INTO option_group (name) VALUES ('test-nhóm một') RETURNING id INTO g1;
  INSERT INTO option_group (name) VALUES ('test-nhóm hai') RETURNING id INTO g2;
  INSERT INTO menu_item_option_group (menu_item_id, option_group_id) VALUES (m, g1);
  INSERT INTO menu_component_station (menu_component_id, station_code) VALUES (c, 'trang_banh');
  SELECT count(*) INTO n FROM record_revision
  WHERE (target_table_code, target_row) IN (('menu_item', m), ('menu_component', c));
  IF n <> 0 THEN RAISE EXCEPTION 'gắn cùng lúc tạo bị chụp thành % lần sửa', n; END IF;

  UPDATE menu_item SET created_at = now() - interval '3 hours' WHERE id = m;
  UPDATE menu_component SET created_at = now() - interval '3 hours' WHERE id = c;

  PERFORM set_config('shop.revision_reason', '', true);
  BEGIN
    INSERT INTO menu_item_option_group (menu_item_id, option_group_id) VALUES (m, g2);
    RAISE EXCEPTION 'database không từ chối lần gắn nhóm không khai lý do';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO menu_component_station (menu_component_id, station_code) VALUES (c, 'gap_banh');
    RAISE EXCEPTION 'database không từ chối lần gắn trạm không khai lý do';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  PERFORM set_config('shop.revision_reason', 'test-gắn thêm', true);
  INSERT INTO menu_item_option_group (menu_item_id, option_group_id) VALUES (m, g2);
  INSERT INTO menu_component_station (menu_component_id, station_code) VALUES (c, 'gap_banh');
  FOR r IN SELECT * FROM (VALUES ('menu_item', m, 'menu_item_option_group'), ('menu_component', c, 'menu_component_station')) v(bang, dong, con)
  LOOP
    SELECT count(*) INTO n FROM record_revision
    WHERE target_table_code = r.bang AND target_row = r.dong AND reason = 'test-gắn thêm' AND person_id = b
      AND jsonb_array_length(before_image -> r.con) = 1 AND jsonb_array_length(after_image -> r.con) = 2;
    IF n <> 1 THEN RAISE EXCEPTION '% có % vết, muốn đúng một', r.con, n; END IF;
  END LOOP;
END $$;
