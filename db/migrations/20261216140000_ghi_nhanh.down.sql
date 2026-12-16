-- QLN-05 — lùi bước ghi nhanh. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE quick_note IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_ghi bigint;
BEGIN
  SELECT count(*) INTO so_ghi FROM quick_note;
  IF so_ghi > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % ghi chú', so_ghi
      USING ERRCODE = 'check_violation', CONSTRAINT = 'quick_note_rollback_check';
  END IF;
END $$;

DROP TRIGGER quick_note_record_revision_trg ON quick_note;
DROP TABLE quick_note;
