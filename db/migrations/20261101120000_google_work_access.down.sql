-- T-278 — không gỡ liên kết Google/cấp quyền đã ghi; khoá trước khi xét để không lọt INSERT chen.
LOCK TABLE account_google_identity IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM account_google_identity) THEN
    RAISE EXCEPTION 'đường lùi từ chối: account_google_identity đang giữ dữ liệu'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_rollback_check';
  END IF;
END $$;
DROP TABLE account_google_identity;
DROP FUNCTION account_google_identity_capture_added_line();
DROP FUNCTION account_google_identity_guard();
