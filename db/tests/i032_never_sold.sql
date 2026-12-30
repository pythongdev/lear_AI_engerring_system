-- I-032 (SMN-14, ADR-190 điểm 8): món, combo chưa bán lần nào thì phải đang ngừng, đang ẩn; mốc bán lần đầu đặt một lần, không xoá được.
-- Lát: docs/product/2-db/64-luoc-do-chua-ban.md.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i032_never_sold', true); END $$;
DO $$
DECLARE chu bigint; m bigint; c bigint; moc timestamptz; n bigint;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  SET LOCAL ROLE shop_app;
  INSERT INTO menu_item (name, discontinued_at) VALUES ('test-món soạn', now()) RETURNING id, first_sold_at INTO m, moc;
  IF moc IS NOT NULL THEN RAISE EXCEPTION 'I-032: món sinh ra đang ngừng mà đã có mốc bán'; END IF;
  UPDATE menu_item SET first_sold_at = now() WHERE id = m RETURNING first_sold_at INTO moc;
  IF moc IS NOT NULL THEN RAISE EXCEPTION 'I-032: ghi thẳng cột làm món chưa bán thành đã bán'; END IF;
  UPDATE menu_item SET discontinued_at = NULL WHERE id = m RETURNING first_sold_at INTO moc;
  IF moc IS NULL THEN RAISE EXCEPTION 'I-032: bắt đầu bán mà không có mốc'; END IF;
  UPDATE menu_item SET discontinued_at = now() WHERE id = m;
  INSERT INTO menu_combo (name, price_vnd, hidden_at, hidden_by_person_id) VALUES ('test-combo soạn', 20000, now(), chu) RETURNING id, first_sold_at INTO c, moc;
  IF moc IS NOT NULL THEN RAISE EXCEPTION 'I-032: combo sinh ra đang ẩn mà đã có mốc bán'; END IF;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity) VALUES (c, m, 1);
  UPDATE menu_combo SET hidden_at = NULL, hidden_by_person_id = NULL WHERE id = c RETURNING first_sold_at INTO moc;
  IF moc IS NULL THEN RAISE EXCEPTION 'I-032: combo bắt đầu bán mà không có mốc'; END IF;
  RESET ROLE;
  -- Kể cả vai chủ database cũng không đưa món đã bán về chưa bán.
  UPDATE menu_item SET first_sold_at = NULL WHERE id = m;
  UPDATE menu_combo SET first_sold_at = NULL, hidden_at = now(), hidden_by_person_id = chu WHERE id = c;
  SELECT (SELECT count(*) FROM menu_item WHERE id = m AND first_sold_at IS NULL)
       + (SELECT count(*) FROM menu_combo WHERE id = c AND first_sold_at IS NULL) INTO n;
  IF n <> 0 THEN RAISE EXCEPTION 'I-032: thứ đã bán quay về chưa bán'; END IF;
END $$;
DO $$ BEGIN
  INSERT INTO menu_item (name) VALUES ('test-bán ngay');
  IF EXISTS (SELECT 1 FROM menu_item WHERE name = 'test-bán ngay' AND first_sold_at IS DISTINCT FROM created_at) THEN
    RAISE EXCEPTION 'I-032: món sinh ra đang bán mà mốc bán khác lúc tạo';
  END IF;
END $$;
