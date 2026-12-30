-- Đường lùi của 20261230150000_xem_gia_combo.up.sql (SMN-15). Đã có người bấm giữ giá thì từ chối: gỡ bảng là mất ai bấm, lúc nào.
LOCK TABLE menu_combo, menu_combo_price_decision IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  SELECT count(*) INTO n FROM menu_combo_price_decision;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: sổ đang giữ % lần giữ giá hay hoàn tác', n
      USING HINT = 'sửa bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;
DROP TABLE menu_combo_price_decision;
ALTER TABLE menu_combo DROP COLUMN price_review_started_at;
