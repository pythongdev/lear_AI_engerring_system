-- TKK-01 — ADR-156 (và Sửa đổi U-134), I-035, I-048; ý định: 34-luoc-do-doi-xoa-tai-khoan-khach.md.
-- File này thắng về tên và định nghĩa ràng buộc.

-- 1. Dấu đã xoá: số và Gmail dời sang cột deleted_*; hai UNIQUE cũ giữ nguyên (ADR-156 điểm 1).
ALTER TABLE customer_account
  ADD COLUMN deleted_at timestamptz,
  ADD COLUMN deleted_phone text COLLATE "vi-x-icu",
  ADD COLUMN deleted_email text COLLATE "vi-x-icu",
  ADD CONSTRAINT customer_account_deleted_phone_check CHECK (deleted_phone COLLATE "C" ~ '^0[1-9][0-9]{8,9}$'),
  ADD CONSTRAINT customer_account_deleted_email_check
    CHECK (deleted_email = lower(deleted_email) AND position('@' IN deleted_email) > 0),
  ADD CONSTRAINT customer_account_deleted_email_length_check CHECK (char_length(deleted_email) <= 254),
  ADD CONSTRAINT customer_account_deleted_check CHECK (
    (deleted_at IS NULL AND deleted_phone IS NULL AND deleted_email IS NULL)
    OR (deleted_at IS NOT NULL AND phone IS NULL AND email IS NULL AND pending_email IS NULL
        AND (deleted_phone IS NOT NULL OR deleted_email IS NOT NULL))),
  DROP CONSTRAINT customer_account_contact_check,
  ADD CONSTRAINT customer_account_contact_check
    CHECK (deleted_at IS NOT NULL OR phone IS NOT NULL OR email IS NOT NULL OR pending_email IS NOT NULL);

-- Chủ quán tìm tài khoản đã xoá chưa biết (ADR-156 Sửa đổi U-134); chỉ giữ dòng đã xoá.
CREATE INDEX customer_account_deleted_idx ON customer_account (deleted_at) WHERE deleted_at IS NOT NULL;

-- Dòng đã xoá không sửa được nữa, kể cả mở lại: database giữ, không do cửa.
CREATE FUNCTION customer_account_deleted_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'tài khoản khách đã xoá không được sửa'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'customer_account_deleted_immutable_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION customer_account_deleted_guard() FROM PUBLIC;
CREATE TRIGGER customer_account_deleted_guard BEFORE UPDATE ON customer_account
  FOR EACH ROW EXECUTE FUNCTION customer_account_deleted_guard();

GRANT UPDATE (phone, deleted_at, deleted_phone, deleted_email) ON customer_account TO shop_app;

-- 2. Xoá khép mọi phiên còn mở bằng lý do riêng (ADR-156 điểm 3).
ALTER TABLE customer_session
  DROP CONSTRAINT customer_session_end_reason_check,
  ADD CONSTRAINT customer_session_end_reason_check
    CHECK (end_reason IN ('dang_xuat', 'doi_mat_khau', 'dat_lai_mat_khau', 'xoa_tai_khoan'));

-- 3. Nhả sub Google: mốc ghi một lần; sub chỉ duy nhất trong các dòng chưa nhả, cùng tên (ADR-156 điểm 2).
ALTER TABLE customer_google_identity
  ADD COLUMN released_at timestamptz,
  DROP CONSTRAINT customer_google_identity_sub_key;
CREATE UNIQUE INDEX customer_google_identity_sub_key ON customer_google_identity (google_sub_code)
  WHERE released_at IS NULL;

CREATE FUNCTION customer_google_identity_released_once_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.released_at IS NOT NULL AND OLD.released_at IS DISTINCT FROM NEW.released_at THEN
    RAISE EXCEPTION 'mốc nhả liên kết Google chỉ được ghi một lần'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'customer_google_identity_released_once_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION customer_google_identity_released_once_guard() FROM PUBLIC;
CREATE TRIGGER customer_google_identity_released_once_check BEFORE UPDATE ON customer_google_identity
  FOR EACH ROW EXECUTE FUNCTION customer_google_identity_released_once_guard();

GRANT UPDATE (released_at) ON customer_google_identity TO shop_app;

-- 4. Chủ quán ghi đã biết một tài khoản đã xoá — bảng không mang tên customer_% vì trỏ người
-- của quán (kiểm ngược I-035/3). Chỉ thêm (ADR-156 Sửa đổi U-134).
CREATE TABLE deleted_customer_ack (
  id bigint GENERATED ALWAYS AS IDENTITY,
  customer_account_id bigint NOT NULL,
  acknowledged_by_person_id bigint NOT NULL,
  acknowledged_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT deleted_customer_ack_pkey PRIMARY KEY (id),
  CONSTRAINT deleted_customer_ack_account_fkey FOREIGN KEY (customer_account_id) REFERENCES customer_account (id),
  CONSTRAINT deleted_customer_ack_person_fkey FOREIGN KEY (acknowledged_by_person_id) REFERENCES person (id),
  CONSTRAINT deleted_customer_ack_account_key UNIQUE (customer_account_id)
);

CREATE FUNCTION deleted_customer_ack_deleted_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  -- Tài khoản không có thì để khoá ngoại trả đúng lớp lỗi.
  IF EXISTS (SELECT 1 FROM customer_account WHERE id = NEW.customer_account_id AND deleted_at IS NULL) THEN
    RAISE EXCEPTION 'chỉ ghi đã biết cho tài khoản khách đã xoá'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'deleted_customer_ack_deleted_account_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION deleted_customer_ack_deleted_guard() FROM PUBLIC;
CREATE TRIGGER deleted_customer_ack_deleted_account_check BEFORE INSERT ON deleted_customer_ack
  FOR EACH ROW EXECUTE FUNCTION deleted_customer_ack_deleted_guard();

CREATE TRIGGER deleted_customer_ack_record_revision_trg AFTER UPDATE ON deleted_customer_ack
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
REVOKE UPDATE ON deleted_customer_ack FROM shop_app;

-- 5. Sổ tối đa 5 địa chỉ giao, nhiều nhất một mặc định (ADR-156 điểm 8, I-048).
CREATE TABLE customer_delivery_address (
  id bigint GENERATED ALWAYS AS IDENTITY,
  customer_account_id bigint NOT NULL,
  label text COLLATE "vi-x-icu" NOT NULL,
  recipient_name text COLLATE "vi-x-icu",
  recipient_phone text COLLATE "vi-x-icu" NOT NULL,
  address text COLLATE "vi-x-icu" NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  removed_at timestamptz,
  CONSTRAINT customer_delivery_address_pkey PRIMARY KEY (id),
  CONSTRAINT customer_delivery_address_account_fkey
    FOREIGN KEY (customer_account_id) REFERENCES customer_account (id),
  CONSTRAINT customer_delivery_address_label_check CHECK (btrim(label) <> ''),
  CONSTRAINT customer_delivery_address_label_length_check CHECK (char_length(label) <= 40),
  CONSTRAINT customer_delivery_address_recipient_name_check CHECK (btrim(recipient_name) <> ''),
  CONSTRAINT customer_delivery_address_recipient_name_length_check CHECK (char_length(recipient_name) <= 100),
  CONSTRAINT customer_delivery_address_recipient_phone_check
    CHECK (recipient_phone COLLATE "C" ~ '^0[1-9][0-9]{8,9}$'),
  CONSTRAINT customer_delivery_address_address_check CHECK (btrim(address) <> ''),
  CONSTRAINT customer_delivery_address_address_length_check CHECK (char_length(address) <= 300),
  CONSTRAINT customer_delivery_address_removed_not_default_check CHECK (removed_at IS NULL OR NOT is_default),
  CONSTRAINT customer_delivery_address_removed_at_check CHECK (removed_at IS NULL OR removed_at >= created_at)
);

CREATE UNIQUE INDEX customer_delivery_address_default_key ON customer_delivery_address (customer_account_id)
  WHERE is_default AND removed_at IS NULL;
-- Trigger trần đếm địa chỉ chưa bỏ của một khách ở mỗi lần thêm, và cửa đọc sổ của khách (TKK-02)
-- lọc đúng như thế; từng phần như hai chỉ mục phiên của T-422.
CREATE INDEX customer_delivery_address_open_of_customer_account_idx ON customer_delivery_address (customer_account_id)
  WHERE removed_at IS NULL;

-- Khoá dòng khách trước khi đếm, giữ đến hết giao dịch — khuôn customer_favourite_set_limit_guard
-- (ADR-145 điểm 8): hai lần thêm song song của cùng khách không lọt thành 6.
CREATE FUNCTION customer_delivery_address_limit_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  PERFORM 1 FROM customer_account WHERE id = NEW.customer_account_id FOR NO KEY UPDATE;
  IF EXISTS (SELECT 1 FROM customer_account WHERE id = NEW.customer_account_id AND deleted_at IS NOT NULL) THEN
    RAISE EXCEPTION 'tài khoản khách đã xoá không thêm được địa chỉ'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'customer_delivery_address_deleted_account_check';
  END IF;
  IF NEW.removed_at IS NULL AND
     (SELECT count(*) FROM customer_delivery_address
      WHERE customer_account_id = NEW.customer_account_id AND removed_at IS NULL) >= 5 THEN
    RAISE EXCEPTION 'mỗi khách chỉ giữ tối đa 5 địa chỉ giao chưa bỏ'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'customer_delivery_address_limit_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION customer_delivery_address_limit_guard() FROM PUBLIC;
CREATE TRIGGER customer_delivery_address_limit_check BEFORE INSERT ON customer_delivery_address
  FOR EACH ROW EXECUTE FUNCTION customer_delivery_address_limit_guard();

CREATE FUNCTION customer_delivery_address_removed_once_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.removed_at IS NOT NULL AND OLD.removed_at IS DISTINCT FROM NEW.removed_at THEN
    RAISE EXCEPTION 'mốc bỏ địa chỉ chỉ được ghi một lần'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'customer_delivery_address_removed_once_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION customer_delivery_address_removed_once_guard() FROM PUBLIC;
CREATE TRIGGER customer_delivery_address_removed_once_check BEFORE UPDATE ON customer_delivery_address
  FOR EACH ROW EXECUTE FUNCTION customer_delivery_address_removed_once_guard();

CREATE TRIGGER customer_delivery_address_record_revision_trg AFTER UPDATE ON customer_delivery_address
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
-- QC-03 cấp SELECT/INSERT và quyền sequence mặc định. QD-50 không xoá cứng; không đổi chủ địa chỉ.
REVOKE UPDATE ON customer_delivery_address FROM shop_app;
GRANT UPDATE (label, recipient_name, recipient_phone, address, is_default, removed_at)
  ON customer_delivery_address TO shop_app;

-- 6. QD-52: khách tự nhả liên kết Google và tự sửa sổ địa chỉ — người sửa rỗng như các bảng khách.
ALTER TABLE record_revision DROP CONSTRAINT record_revision_person_check,
  ADD CONSTRAINT record_revision_person_check CHECK (person_id IS NOT NULL OR target_table_code IN
    ('customer_account', 'customer_password', 'customer_session', 'customer_password_reset', 'customer_email_verification',
     'model_call', 'customer_favourite_set', 'customer_favourite_line', 'customer_favourite_line_option',
     'customer_google_identity', 'customer_delivery_address'));

-- 7. Chép bộ giao đang nhớ thành một địa chỉ mặc định nhãn Nhà (ADR-156 điểm 10). Số người nhận:
-- delivery_phone (gõ tự do) đưa về dạng chuẩn — bỏ ký tự không phải số, đầu 84 thành 0 — nếu ra
-- đúng dạng thì dùng, không thì lấy số của tài khoản. Không có số chuẩn nào, hay không có địa chỉ,
-- thì bỏ qua dòng ấy: bộ cũ vẫn ở delivery_* cho tới lát dọn. Không thu quyền cột delivery_*.
INSERT INTO customer_delivery_address (customer_account_id, label, recipient_name, recipient_phone, address, is_default)
SELECT id, 'Nhà', delivery_name, recipient_phone, delivery_address, true
FROM (
  SELECT c.id, c.delivery_name, c.delivery_address,
         CASE
           WHEN n.digits COLLATE "C" ~ '^0[1-9][0-9]{8,9}$' THEN n.digits
           WHEN n.digits COLLATE "C" ~ '^84[1-9][0-9]{8,9}$' THEN '0' || substr(n.digits, 3)
           ELSE c.phone
         END AS recipient_phone
  FROM customer_account c
  CROSS JOIN LATERAL (SELECT regexp_replace(coalesce(c.delivery_phone, ''), '[^0-9]', '', 'g') AS digits) n
  WHERE c.deleted_at IS NULL
    AND (c.delivery_name IS NOT NULL OR c.delivery_phone IS NOT NULL OR c.delivery_address IS NOT NULL)
) src
WHERE recipient_phone IS NOT NULL AND delivery_address IS NOT NULL;
