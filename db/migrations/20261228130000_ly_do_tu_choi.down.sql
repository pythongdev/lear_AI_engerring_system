-- T-583 — không gỡ lý do từ chối đã ghi (ADR-183 điểm 10).
LOCK TABLE account IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM account WHERE rejection_reason IS NOT NULL) THEN
    RAISE EXCEPTION 'đường lùi từ chối: account đang giữ lý do từ chối'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_rejection_reason_rollback_check';
  END IF;
END $$;
REVOKE UPDATE (rejection_reason) ON account FROM shop_app;
ALTER TABLE account
  DROP CONSTRAINT account_rejection_reason_status_check,
  DROP CONSTRAINT account_rejection_reason_length_check,
  DROP CONSTRAINT account_rejection_reason_check,
  DROP COLUMN rejection_reason;
