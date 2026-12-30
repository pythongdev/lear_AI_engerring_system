-- Đường lùi của 20261230140000_chua_ban.up.sql (SMN-14). Còn món hay combo chưa bán bao giờ thì từ chối: gỡ cột là chúng thành
-- đã ngừng, đã ẩn, không ai còn biết là đang chờ soát.
LOCK TABLE menu_item, menu_combo IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  SELECT (SELECT count(*) FROM menu_item WHERE first_sold_at IS NULL)
       + (SELECT count(*) FROM menu_combo WHERE first_sold_at IS NULL) INTO n;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: menu đang giữ % món hay combo chưa bán lần nào', n
      USING HINT = 'bắt đầu bán hết rồi lùi, hoặc sửa bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;
DROP TRIGGER menu_item_first_sold_trg ON menu_item;
DROP TRIGGER menu_combo_first_sold_trg ON menu_combo;
DROP FUNCTION menu_item_first_sold();
DROP FUNCTION menu_combo_first_sold();
ALTER TABLE menu_item DROP COLUMN first_sold_at;
ALTER TABLE menu_combo DROP COLUMN first_sold_at;
