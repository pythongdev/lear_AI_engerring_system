-- I-032 và I-018 (SMN-12, ADR-190 điểm 6): dòng mới luôn đứng cuối; đổi chỗ trong một câu không vấp khoá duy nhất và để vết;
-- hai dòng không giữ chung một chỗ. Lát: docs/product/2-db/60-luoc-do-thu-tu-menu.md.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i032_menu_display_order', true); END $$;
DO $$
DECLARE chu bigint; d1 bigint; d2 bigint; d3 bigint; c1 bigint; c2 bigint; n bigint;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  SET LOCAL ROLE shop_app;
  INSERT INTO menu_category (name) VALUES ('test-Ổi') RETURNING id, display_order INTO d1, c1;
  INSERT INTO menu_category (name) VALUES ('test-Bánh') RETURNING id, display_order INTO d2, c2;
  IF c2 <= c1 OR EXISTS (SELECT 1 FROM menu_category WHERE id <> d2 AND display_order > c2) THEN
    RAISE EXCEPTION 'I-032: danh mục mới không đứng cuối (% rồi %)', c1, c2;
  END IF;
  UPDATE menu_category SET display_order = CASE id WHEN d1 THEN c2 ELSE c1 END WHERE id IN (d1, d2);
  RESET ROLE;
  SELECT count(*) INTO n FROM record_revision WHERE target_table_code = 'menu_category' AND target_row IN (d1, d2)
    AND before_image -> 'display_order' IS DISTINCT FROM after_image -> 'display_order' AND person_id = chu;
  IF n <> 2 THEN RAISE EXCEPTION 'I-018: đổi chỗ hai danh mục phải để hai vết, có %', n; END IF;
  INSERT INTO menu_category (name) VALUES ('test-Sau cùng') RETURNING id INTO d3;
  IF (SELECT max(display_order) FROM menu_category WHERE id <> d3) >= (SELECT display_order FROM menu_category WHERE id = d3) THEN
    RAISE EXCEPTION 'I-032: danh mục thêm sau khi xếp lại không đứng cuối';
  END IF;
  BEGIN
    UPDATE menu_category SET display_order = c1 WHERE id = d3;
    RAISE EXCEPTION 'I-032: hai danh mục giữ chung một chỗ mà database nhận';
  EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'I-032 bị từ chối (chung chỗ): %', SQLERRM;
  END;
END $$;
