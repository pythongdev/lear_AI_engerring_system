-- TKY-20 — lùi bước việc định kỳ. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE recurring_task, recurring_task_completion IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_ghi bigint;
BEGIN
  SELECT count(*) INTO so_ghi FROM recurring_task;
  IF so_ghi > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % việc định kỳ', so_ghi
      USING ERRCODE = 'check_violation', CONSTRAINT = 'recurring_task_rollback_check';
  END IF;
END $$;

DROP TRIGGER recurring_task_completion_record_revision_trg ON recurring_task_completion;
DROP TRIGGER recurring_task_record_revision_trg ON recurring_task;
DROP TABLE recurring_task_completion;
DROP TABLE recurring_task;
