-- QLN-03 — lùi bước thời tiết. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE weather_day IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE row_count bigint;
BEGIN
  SELECT count(*) INTO row_count FROM weather_day;
  IF row_count > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: weather_day đang giữ % ngày đã ghi', row_count
      USING ERRCODE = 'check_violation', CONSTRAINT = 'weather_day_rollback_check';
  END IF;
END $$;

DROP TRIGGER weather_day_record_revision_trg ON weather_day;
DROP TABLE weather_day;
