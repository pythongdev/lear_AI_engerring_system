-- VDB-10: không bỏ ghi chú khách đã trả từ hôm trước.
LOCK TABLE bill IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM bill WHERE paid_earlier_date IS NOT NULL) THEN
    RAISE EXCEPTION 'đường lùi từ chối: đang giữ hoá đơn khách trả từ hôm trước'
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;
ALTER TABLE bill
  DROP CONSTRAINT bill_paid_earlier_check,
  DROP COLUMN paid_earlier_date;
