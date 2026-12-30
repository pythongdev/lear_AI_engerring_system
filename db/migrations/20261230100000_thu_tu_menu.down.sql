-- Đường lùi của 20261230100000_thu_tu_menu.up.sql (SMN-12). Chủ quán đã xếp lần nào thì từ chối: gỡ cột là mất thứ tự ấy.
LOCK TABLE menu_category, menu_item_category IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  -- Món chuyển nhóm cũng đổi số nhưng không phải chủ quán xếp: chỉ đếm lần đổi chỗ trong cùng nhóm.
  SELECT count(*) INTO n FROM record_revision
  WHERE target_table_code IN ('menu_category', 'menu_item_category')
    AND before_image -> 'display_order' IS DISTINCT FROM after_image -> 'display_order'
    AND before_image -> 'menu_category_id' IS NOT DISTINCT FROM after_image -> 'menu_category_id';
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: record_revision đang giữ % vết đổi thứ tự menu', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;
DROP TRIGGER menu_item_category_moved_goes_last_trg ON menu_item_category;
DROP FUNCTION menu_item_category_moved_goes_last();
ALTER TABLE menu_item_category DROP COLUMN display_order;
ALTER TABLE menu_category DROP COLUMN display_order;
DROP SEQUENCE menu_display_order_seq;
