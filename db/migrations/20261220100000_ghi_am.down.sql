-- QLN-08 — lùi bước ghi âm. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
-- Tệp trong kho không do database giữ; còn dòng thì từ chối, để không mất đường tới tệp.
LOCK TABLE quick_note_recording IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_tep bigint;
BEGIN
  SELECT count(*) INTO so_tep FROM quick_note_recording;
  IF so_tep > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % ghi âm', so_tep
      USING ERRCODE = 'check_violation', CONSTRAINT = 'quick_note_recording_rollback_check';
  END IF;
END $$;

DROP TRIGGER quick_note_recording_record_revision_trg ON quick_note_recording;
DROP TABLE quick_note_recording;
