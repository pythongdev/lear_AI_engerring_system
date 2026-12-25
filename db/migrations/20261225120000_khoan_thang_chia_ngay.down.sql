-- TQ3-20 — QC-05, ADR-065: không gỡ cột đang giữ giá trị đã ghi. Khoá trước phép kiểm.
LOCK TABLE expense_category, expense IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE stored_count bigint;
BEGIN
  -- Mặc định (cờ tắt, tháng rỗng, chia 1 ngày) không phải dữ liệu đã ghi.
  SELECT (SELECT count(*) FROM expense_category WHERE billed_monthly)
       + (SELECT count(*) FROM expense WHERE bill_month IS NOT NULL OR spread_days <> 1) INTO stored_count;
  IF stored_count > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % loại trả theo tháng hay khoản chi mang tháng, số ngày chia', stored_count;
  END IF;
END $$;

DROP TRIGGER expense_allocation_category_check ON expense;
DROP FUNCTION expense_allocation_category_guard();
DROP INDEX expense_bill_month_idx;
REVOKE UPDATE (bill_month, spread_days) ON expense FROM shop_app;
ALTER TABLE expense
  DROP CONSTRAINT expense_month_or_spread_check,
  DROP CONSTRAINT expense_spread_days_range_check,
  DROP CONSTRAINT expense_bill_month_first_day_check,
  DROP COLUMN spread_days,
  DROP COLUMN bill_month;
REVOKE UPDATE (billed_monthly) ON expense_category FROM shop_app;
ALTER TABLE expense_category
  DROP CONSTRAINT expense_category_monthly_not_supply_check,
  DROP COLUMN billed_monthly;
