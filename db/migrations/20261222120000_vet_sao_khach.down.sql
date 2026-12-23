-- T-521 — lùi miền người sửa rỗng của table_session_rating. Khoá vết trước khi kiểm để không có lần chấm lại chen giữa.
-- Chặn khi đã có vết sao không người: trả ràng buộc cũ lúc ấy sẽ hỏng, và xoá vết là mất lịch sử (QD-50).
LOCK TABLE record_revision IN SHARE ROW EXCLUSIVE MODE;
DO $$
DECLARE so bigint;
BEGIN
  SELECT count(*) INTO so FROM record_revision WHERE target_table_code = 'table_session_rating' AND person_id IS NULL;
  IF so > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % vết chấm lại của khách không người', so
      USING ERRCODE = 'check_violation', CONSTRAINT = 'table_session_rating_revision_rollback_check';
  END IF;
END $$;

ALTER TABLE record_revision DROP CONSTRAINT record_revision_person_check,
  ADD CONSTRAINT record_revision_person_check CHECK (person_id IS NOT NULL OR target_table_code IN
    ('customer_account', 'customer_password', 'customer_session', 'customer_password_reset', 'customer_email_verification',
     'model_call', 'customer_favourite_set', 'customer_favourite_line', 'customer_favourite_line_option',
     'customer_google_identity', 'customer_delivery_address'));
