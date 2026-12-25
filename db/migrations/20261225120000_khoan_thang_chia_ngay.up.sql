-- TQ3-20 — ADR-182 điểm 5–7: loại chi trả theo tháng, tháng của hoá đơn, số ngày chia.
-- Ý định và ánh xạ: docs/product/2-db/46-luoc-do-khoan-thang-chia-ngay.md.
-- Khoản cũ giữ tháng rỗng và chia 1 ngày: không ai đoán tháng từ ngày chi.
ALTER TABLE expense_category
  ADD COLUMN billed_monthly boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT expense_category_monthly_not_supply_check CHECK (NOT (billed_monthly AND tracks_supply));
GRANT UPDATE (billed_monthly) ON expense_category TO shop_app;

ALTER TABLE expense
  ADD COLUMN bill_month date,
  ADD COLUMN spread_days integer NOT NULL DEFAULT 1,
  ADD CONSTRAINT expense_bill_month_first_day_check CHECK (EXTRACT(DAY FROM bill_month) = 1),
  ADD CONSTRAINT expense_spread_days_range_check CHECK (spread_days BETWEEN 1 AND 366),
  ADD CONSTRAINT expense_month_or_spread_check CHECK (bill_month IS NULL OR spread_days = 1);
GRANT UPDATE (bill_month, spread_days) ON expense TO shop_app;
-- Cửa đọc tháng tìm hoá đơn theo tháng; phần lớn khoản không mang tháng.
CREATE INDEX expense_bill_month_idx ON expense (bill_month) WHERE bill_month IS NOT NULL;

-- Thứ có theo dõi lượng trừ vào lãi theo lượng dùng, nên khoản mua nó không mang cách chia nào.
-- tracks_supply không ai sửa được sau khi tạo (KC-02), nên kiểm ở phía khoản chi là đủ.
CREATE FUNCTION expense_allocation_category_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF (NEW.bill_month IS NOT NULL OR NEW.spread_days <> 1)
     AND EXISTS (SELECT 1 FROM expense_category WHERE id = NEW.expense_category_id AND tracks_supply) THEN
    RAISE EXCEPTION 'khoản chi của loại có theo dõi lượng không mang tháng hoá đơn hay số ngày chia'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'expense_allocation_category_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION expense_allocation_category_guard() FROM PUBLIC;
CREATE TRIGGER expense_allocation_category_check BEFORE INSERT OR UPDATE ON expense
  FOR EACH ROW EXECUTE FUNCTION expense_allocation_category_guard();
