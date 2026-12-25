-- T-563 — QC-05, ADR-065: không gỡ cột đang giữ giá trị đã ghi. Khoá trước phép kiểm.
LOCK TABLE holiday_bonus IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE stored_count bigint;
BEGIN
  -- Mặc định (chia 1 ngày) không phải dữ liệu đã ghi.
  SELECT count(*) INTO stored_count FROM holiday_bonus WHERE spread_days <> 1;
  IF stored_count > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % khoản thưởng chia nhiều ngày', stored_count;
  END IF;
END $$;

REVOKE UPDATE (spread_days) ON holiday_bonus FROM shop_app;
ALTER TABLE holiday_bonus
  DROP CONSTRAINT holiday_bonus_spread_days_range_check,
  DROP COLUMN spread_days;
