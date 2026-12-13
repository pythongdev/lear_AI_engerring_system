-- Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE sales_order_urgency IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE row_count bigint;
BEGIN
  SELECT count(*) INTO row_count FROM sales_order_urgency;
  IF row_count > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: sales_order_urgency đang giữ % giá trị đã ghi', row_count
      USING ERRCODE = 'check_violation', CONSTRAINT = 'sales_order_urgency_rollback_check';
  END IF;
END $$;

DROP TRIGGER sales_order_urgency_record_revision_trg ON sales_order_urgency;
DROP TRIGGER sales_order_urgency_cleared_once_check ON sales_order_urgency;
DROP TRIGGER sales_order_urgency_order_state_check ON sales_order_urgency;
DROP FUNCTION sales_order_queue_key(bigint);
DROP TYPE sales_order_queue_position;
DROP FUNCTION sales_order_urgency_cleared_once_guard();
DROP FUNCTION sales_order_urgency_order_state_guard();
DROP TABLE sales_order_urgency;
