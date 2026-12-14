-- QLN-02 — lùi bước tin giờ đến. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE arrival_notice IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE row_count bigint;
BEGIN
  SELECT count(*) INTO row_count FROM arrival_notice;
  IF row_count > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: arrival_notice đang giữ % tin đã gửi', row_count
      USING ERRCODE = 'check_violation', CONSTRAINT = 'arrival_notice_rollback_check';
  END IF;
END $$;

DROP TRIGGER arrival_notice_record_revision_trg ON arrival_notice;
DROP TRIGGER arrival_notice_update_check ON arrival_notice;
DROP FUNCTION arrival_notice_update_guard();
DROP TABLE arrival_notice;
