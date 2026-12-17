-- QLN-06 — lùi bước tiền công. Khoá trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE wage_entry, person IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_dong bigint; so_nhip bigint;
BEGIN
  SELECT count(*) INTO so_dong FROM wage_entry;
  SELECT count(*) INTO so_nhip FROM person WHERE pay_rhythm_code IS NOT NULL;
  IF so_dong > 0 OR so_nhip > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % dòng tiền công, % người có nhịp trả', so_dong, so_nhip
      USING ERRCODE = 'check_violation', CONSTRAINT = 'wage_entry_rollback_check';
  END IF;
END $$;

DROP TRIGGER wage_entry_record_revision_trg ON wage_entry;
DROP TRIGGER wage_entry_guard_trg ON wage_entry;
DROP TABLE wage_entry;
DROP FUNCTION wage_entry_guard();
ALTER TABLE person DROP CONSTRAINT person_pay_rhythm_not_owner_check;
ALTER TABLE person DROP CONSTRAINT person_pay_rhythm_check;
ALTER TABLE person DROP COLUMN pay_rhythm_code;
