-- T-563 — ADR-182 điểm 6: khoản thưởng mang số ngày chia, cùng trần với khoản chi.
-- Ý định và ánh xạ: docs/product/2-db/47-luoc-do-thuong-chia-ngay.md.
-- Khoản cũ chia 1 ngày: tính hết vào ngày trả, như trước. Két vẫn trừ cả khoản ở ngày trả (I-021, I-028).
ALTER TABLE holiday_bonus
  ADD COLUMN spread_days integer NOT NULL DEFAULT 1,
  ADD CONSTRAINT holiday_bonus_spread_days_range_check CHECK (spread_days BETWEEN 1 AND 366);
GRANT UPDATE (spread_days) ON holiday_bonus TO shop_app;
