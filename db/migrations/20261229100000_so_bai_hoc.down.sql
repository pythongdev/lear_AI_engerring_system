-- TKY-13 — lùi bước sổ bài học. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE improvement_trial IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_ghi bigint;
BEGIN
  SELECT count(*) INTO so_ghi FROM improvement_trial;
  IF so_ghi > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % việc trong sổ bài học', so_ghi
      USING ERRCODE = 'check_violation', CONSTRAINT = 'improvement_trial_rollback_check';
  END IF;
END $$;

DROP TRIGGER improvement_trial_record_revision_trg ON improvement_trial;
DROP TABLE improvement_trial;
