-- T-278 — ADR-135, I-037: chỉ chủ quán nối một Google đã xác minh với account người làm.
-- Subject thuộc customer_google_identity.google_sub_code; không sao chép subject/email hoặc tự tạo quyền.
CREATE TABLE account_google_identity (
  id bigint GENERATED ALWAYS AS IDENTITY,
  account_id bigint NOT NULL,
  customer_google_identity_id bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  CONSTRAINT account_google_identity_pkey PRIMARY KEY (id),
  CONSTRAINT account_google_identity_account_fkey FOREIGN KEY (account_id) REFERENCES account (id),
  CONSTRAINT account_google_identity_customer_google_fkey FOREIGN KEY (customer_google_identity_id) REFERENCES customer_google_identity (id),
  CONSTRAINT account_google_identity_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT account_google_identity_account_key UNIQUE (account_id),
  CONSTRAINT account_google_identity_customer_google_key UNIQUE (customer_google_identity_id)
);

-- Khoá account trước INSERT để gắn Google và khoá account không vượt qua nhau.
-- Người gọi lạ để FK từ chối; actor trống/sai không được mượn dấu chủ quán trên dòng.
CREATE FUNCTION account_google_identity_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE v_owner boolean; v_status text;
BEGIN
  IF actor_person_id() IS DISTINCT FROM NEW.created_by_person_id THEN
    RAISE EXCEPTION 'người cấp Google phải là actor của giao dịch'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_actor_check';
  END IF;
  SELECT is_owner INTO v_owner FROM person WHERE id = NEW.created_by_person_id;
  IF FOUND AND NOT v_owner THEN
    RAISE EXCEPTION 'chỉ chủ quán được cấp liên kết Google cho người làm'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_owner_check';
  END IF;
  SELECT status INTO v_status FROM account WHERE id = NEW.account_id FOR UPDATE;
  IF FOUND AND v_status <> 'hoat_dong' THEN
    RAISE EXCEPTION 'chỉ account hoạt động nhận được liên kết Google'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_active_account_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION account_google_identity_guard() FROM PUBLIC;
CREATE TRIGGER account_google_identity_guard_trg BEFORE INSERT ON account_google_identity
  FOR EACH ROW EXECUTE FUNCTION account_google_identity_guard();

-- Cùng khuôn record_revision_capture_added_line của I-018: tạo cùng cha là nội dung lúc tạo;
-- thêm vào account đã có là lần sửa account, phải có lý do và actor trong cùng giao dịch.
CREATE FUNCTION account_google_identity_capture_added_line() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE v_parent jsonb; v_lines jsonb;
        v_reason text := NULLIF(btrim(current_setting('shop.revision_reason', true)), '');
BEGIN
  SELECT to_jsonb(a) INTO v_parent FROM account a
  WHERE a.id = NEW.account_id AND a.created_at < NEW.created_at;
  IF v_parent IS NULL THEN
    RETURN NULL;
  END IF;
  IF v_reason IS NULL THEN
    RAISE EXCEPTION 'gắn Google vào account đã có phải khai lý do'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'record_revision_reason_declared_check';
  END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY g.id), '[]'::jsonb) INTO v_lines
  FROM account_google_identity g WHERE g.account_id = NEW.account_id AND g.id <> NEW.id;
  INSERT INTO record_revision (target_table_code, target_row, before_image, after_image, reason, person_id)
  VALUES ('account', NEW.account_id,
          v_parent || jsonb_build_object('account_google_identity', v_lines),
          v_parent || jsonb_build_object('account_google_identity', v_lines || jsonb_build_array(to_jsonb(NEW))),
          v_reason, actor_person_id());
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION account_google_identity_capture_added_line() FROM PUBLIC;
CREATE TRIGGER account_google_identity_added_line_trg AFTER INSERT ON account_google_identity
  FOR EACH ROW EXECUTE FUNCTION account_google_identity_capture_added_line();
CREATE TRIGGER account_google_identity_record_revision_trg AFTER UPDATE ON account_google_identity
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
REVOKE UPDATE, DELETE ON account_google_identity FROM shop_app;
