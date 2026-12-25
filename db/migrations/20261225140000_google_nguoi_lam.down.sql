-- T-566 — không gỡ liên kết Google của người làm đã ghi (ADR-183).
LOCK TABLE account_google_identity, login_session IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM account_google_identity) THEN
    RAISE EXCEPTION 'đường lùi từ chối: account_google_identity đang giữ dữ liệu'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_rollback_check';
  END IF;
  IF EXISTS (SELECT 1 FROM login_session WHERE end_reason = 'go_google') THEN
    RAISE EXCEPTION 'đường lùi từ chối: login_session đang giữ phiên kết thúc vì gỡ Google'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'login_session_go_google_rollback_check';
  END IF;
END $$;
ALTER TABLE login_session
  DROP CONSTRAINT login_session_end_reason_check,
  ADD CONSTRAINT login_session_end_reason_check
    CHECK (end_reason IN ('dang_xuat', 'doi_mat_khau', 'dat_lai_mat_khau', 'khoa_tai_khoan'));
DROP TABLE account_google_identity;
DROP FUNCTION account_google_identity_release_guard();
DROP FUNCTION account_google_identity_link_guard();
