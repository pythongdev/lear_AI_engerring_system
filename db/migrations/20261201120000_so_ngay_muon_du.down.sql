-- TQ-03, ADR-149 điểm 7: docs/product/2-db/31-luoc-do-so-ngay-muon-du.md.
-- đường lùi từ chối khi còn số ngày chủ quán đã đặt. Migration chạy trong giao dịch.
LOCK TABLE supply_item IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM supply_item WHERE target_days IS NOT NULL) THEN
    RAISE EXCEPTION 'supply_item_target_days_in_use';
  END IF;
END $$;
REVOKE UPDATE (target_days) ON supply_item FROM shop_app;
ALTER TABLE supply_item DROP CONSTRAINT supply_item_target_days_positive_check;
ALTER TABLE supply_item DROP COLUMN target_days;
