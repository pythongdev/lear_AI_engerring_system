-- SMN-12 — ADR-190 điểm 6: chủ quán tự xếp thứ tự danh mục và món (I-032). Ý định: docs/product/2-db/60-luoc-do-thu-tu-menu.md.
-- Một dãy số chung cấp chỗ cuối cho mọi dòng mới, nên không cần đọc số lớn nhất và hai người thêm cùng lúc không trùng chỗ.
CREATE SEQUENCE menu_display_order_seq AS bigint;

ALTER TABLE menu_category ADD COLUMN display_order bigint;
ALTER TABLE menu_item_category ADD COLUMN display_order bigint;

-- Điền đúng thứ tự khách đang thấy: danh mục theo tên, món theo lúc tạo, Canh bánh cuốn cuối nhóm (T-261).
-- Việc của migration, không phải lần sửa của ai, nên tắt vết trong lúc điền; cả bước là một giao dịch.
ALTER TABLE menu_category DISABLE TRIGGER menu_category_record_revision_trg;
ALTER TABLE menu_item_category DISABLE TRIGGER menu_item_category_record_revision_trg;
UPDATE menu_category c SET display_order = x.n
FROM (SELECT id, row_number() OVER (ORDER BY name, id) AS n FROM menu_category) x WHERE x.id = c.id;
UPDATE menu_item_category c SET display_order = x.n
FROM (SELECT mc.id, row_number() OVER (ORDER BY m.name = 'Canh bánh cuốn', m.id) AS n
      FROM menu_item_category mc JOIN menu_item m ON m.id = mc.menu_item_id) x WHERE x.id = c.id;
ALTER TABLE menu_category ENABLE TRIGGER menu_category_record_revision_trg;
ALTER TABLE menu_item_category ENABLE TRIGGER menu_item_category_record_revision_trg;
SELECT setval('menu_display_order_seq', 1 + (SELECT count(*) FROM menu_category) + (SELECT count(*) FROM menu_item_category), false);

ALTER TABLE menu_category
  ALTER COLUMN display_order SET DEFAULT nextval('menu_display_order_seq'),
  ALTER COLUMN display_order SET NOT NULL,
  ADD CONSTRAINT menu_category_display_order_key UNIQUE (display_order) DEFERRABLE;
ALTER TABLE menu_item_category
  ALTER COLUMN display_order SET DEFAULT nextval('menu_display_order_seq'),
  ALTER COLUMN display_order SET NOT NULL,
  ADD CONSTRAINT menu_item_category_display_order_key UNIQUE (display_order) DEFERRABLE;

-- Món chuyển nhóm đứng cuối nhóm mới. Đặt ở đây vì cột chỉ có một cửa sửa (QC-13), còn việc chuyển nhóm là của cửa khác.
CREATE FUNCTION menu_item_category_moved_goes_last() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  NEW.display_order := nextval('menu_display_order_seq');
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION menu_item_category_moved_goes_last() FROM PUBLIC;
CREATE TRIGGER menu_item_category_moved_goes_last_trg BEFORE UPDATE OF menu_category_id ON menu_item_category
  FOR EACH ROW WHEN (OLD.menu_category_id IS DISTINCT FROM NEW.menu_category_id) EXECUTE FUNCTION menu_item_category_moved_goes_last();

GRANT UPDATE (display_order) ON menu_category TO shop_app;
GRANT UPDATE (display_order) ON menu_item_category TO shop_app;
