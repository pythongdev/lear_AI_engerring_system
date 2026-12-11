-- TKK-01 — QD-50, ADR-156: chỉ lùi khi chưa có gì do lát này cất.
-- Khoá mọi bảng trước phép đếm, không cho ghi chen giữa phép kiểm và DDL.
LOCK TABLE customer_account, customer_session, customer_google_identity, deleted_customer_ack,
  customer_delivery_address IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE stored_count bigint;
BEGIN
  SELECT (SELECT count(*) FROM customer_account WHERE deleted_at IS NOT NULL)
       + (SELECT count(*) FROM customer_session WHERE end_reason = 'xoa_tai_khoan')
       + (SELECT count(*) FROM customer_google_identity WHERE released_at IS NOT NULL)
       + (SELECT count(*) FROM deleted_customer_ack)
       + (SELECT count(*) FROM customer_delivery_address) INTO stored_count;
  IF stored_count > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: lát đổi/xoá tài khoản khách và sổ địa chỉ đang giữ % giá trị đã ghi', stored_count
      USING ERRCODE = 'check_violation', CONSTRAINT = 'customer_delivery_address_rollback_check';
  END IF;
END $$;

-- Trả đúng miền miễn người của bước 20261121090000_yeu_thich.
ALTER TABLE record_revision DROP CONSTRAINT record_revision_person_check,
  ADD CONSTRAINT record_revision_person_check CHECK (person_id IS NOT NULL OR target_table_code IN
    ('customer_account', 'customer_password', 'customer_session', 'customer_password_reset', 'customer_email_verification',
     'model_call', 'customer_favourite_set', 'customer_favourite_line', 'customer_favourite_line_option'));

DROP TRIGGER customer_delivery_address_record_revision_trg ON customer_delivery_address;
DROP TRIGGER customer_delivery_address_removed_once_check ON customer_delivery_address;
DROP TRIGGER customer_delivery_address_limit_check ON customer_delivery_address;
DROP FUNCTION customer_delivery_address_removed_once_guard();
DROP FUNCTION customer_delivery_address_limit_guard();
DROP TABLE customer_delivery_address;

DROP TRIGGER deleted_customer_ack_record_revision_trg ON deleted_customer_ack;
DROP TRIGGER deleted_customer_ack_deleted_account_check ON deleted_customer_ack;
DROP FUNCTION deleted_customer_ack_deleted_guard();
DROP TABLE deleted_customer_ack;

REVOKE UPDATE (released_at) ON customer_google_identity FROM shop_app;
DROP TRIGGER customer_google_identity_released_once_check ON customer_google_identity;
DROP FUNCTION customer_google_identity_released_once_guard();
DROP INDEX customer_google_identity_sub_key;
ALTER TABLE customer_google_identity
  DROP COLUMN released_at,
  ADD CONSTRAINT customer_google_identity_sub_key UNIQUE (google_sub_code);

ALTER TABLE customer_session
  DROP CONSTRAINT customer_session_end_reason_check,
  ADD CONSTRAINT customer_session_end_reason_check
    CHECK (end_reason IN ('dang_xuat', 'doi_mat_khau', 'dat_lai_mat_khau'));

REVOKE UPDATE (phone, deleted_at, deleted_phone, deleted_email) ON customer_account FROM shop_app;
DROP TRIGGER customer_account_deleted_guard ON customer_account;
DROP FUNCTION customer_account_deleted_guard();
DROP INDEX customer_account_deleted_idx;
ALTER TABLE customer_account
  DROP CONSTRAINT customer_account_contact_check,
  ADD CONSTRAINT customer_account_contact_check CHECK (phone IS NOT NULL OR email IS NOT NULL OR pending_email IS NOT NULL),
  DROP CONSTRAINT customer_account_deleted_check,
  DROP COLUMN deleted_email,
  DROP COLUMN deleted_phone,
  DROP COLUMN deleted_at;
