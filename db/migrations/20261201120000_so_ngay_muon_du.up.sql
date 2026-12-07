-- TQ-03, ADR-149 điểm 7: docs/product/2-db/31-luoc-do-so-ngay-muon-du.md.
ALTER TABLE supply_item ADD COLUMN target_days integer;
ALTER TABLE supply_item ADD CONSTRAINT supply_item_target_days_positive_check
  CHECK (target_days > 0);
GRANT UPDATE (target_days) ON supply_item TO shop_app;
