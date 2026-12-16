-- QLN-04 — lùi bước câu nhắc nhanh. Khoá hai bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE quick_reminder, quick_reminder_send IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_cau bigint; so_luot bigint;
BEGIN
  SELECT count(*) INTO so_cau FROM quick_reminder;
  SELECT count(*) INTO so_luot FROM quick_reminder_send;
  IF so_cau > 0 OR so_luot > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % câu nhắc và % lượt gửi', so_cau, so_luot
      USING ERRCODE = 'check_violation', CONSTRAINT = 'quick_reminder_rollback_check';
  END IF;
END $$;

DROP TRIGGER quick_reminder_send_record_revision_trg ON quick_reminder_send;
DROP TRIGGER quick_reminder_record_revision_trg ON quick_reminder;
DROP TABLE quick_reminder_send;
DROP TABLE quick_reminder;
