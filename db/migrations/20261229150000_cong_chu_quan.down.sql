-- Đường lùi của 20261229150000_cong_chu_quan.up.sql (TKY-23).
-- QC-05 / ADR-065: từ chối khi còn loại nào mang cờ. Khoá trước phép kiểm.
LOCK TABLE expense_category IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  SELECT count(*) INTO n FROM expense_category WHERE owner_wage;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % loại chi mang cờ công của chủ quán', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

REVOKE UPDATE (owner_wage) ON expense_category FROM shop_app;
ALTER TABLE expense_category
  DROP CONSTRAINT expense_category_owner_wage_not_supply_check,
  DROP CONSTRAINT expense_category_owner_wage_not_from_till_check,
  DROP COLUMN owner_wage;
