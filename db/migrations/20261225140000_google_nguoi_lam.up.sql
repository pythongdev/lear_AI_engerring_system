-- T-566 — ADR-183 điểm 2, 4, 5; I-033, I-018. Ý định: docs/product/2-db/48-luoc-do-google-nguoi-lam.md.
CREATE TABLE account_google_identity (
  id bigint GENERATED ALWAYS AS IDENTITY,
  account_id bigint NOT NULL,
  google_sub_code text COLLATE "C" NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  released_at timestamptz,
  CONSTRAINT account_google_identity_pkey PRIMARY KEY (id),
  CONSTRAINT account_google_identity_account_fkey FOREIGN KEY (account_id) REFERENCES account (id),
  CONSTRAINT account_google_identity_sub_check CHECK (btrim(google_sub_code) <> '' AND length(google_sub_code) <= 255),
  CONSTRAINT account_google_identity_released_at_check CHECK (released_at >= created_at)
);
-- Chỉ dòng chưa nhả giữ chỗ: yêu cầu thừa nhả ra thì người ấy gắn được vào tài khoản thật.
CREATE UNIQUE INDEX account_google_identity_account_key ON account_google_identity (account_id) WHERE released_at IS NULL;
CREATE UNIQUE INDEX account_google_identity_sub_key ON account_google_identity (google_sub_code) WHERE released_at IS NULL;

-- Tạo cùng giao dịch với tài khoản là nội dung lúc tạo, không vết. Gắn sau là một lần sửa tài khoản: chỉ chính chủ,
-- tài khoản đang hoạt động, để lại vết trên account (khuôn record_revision_capture_added_line, ADR-081).
-- Hàm riêng vì có hai luật ấy; `<>` chứ không `<`, để giao dịch mở trước lúc tạo tài khoản cũng không né được vết.
CREATE FUNCTION account_google_identity_link_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE
  a account%ROWTYPE;
  v_reason text := NULLIF(btrim(current_setting('shop.revision_reason', true)), '');
  v_lines jsonb;
BEGIN
  -- Khoá dòng tài khoản để lần khoá cùng lúc không vượt qua lần gắn.
  SELECT * INTO a FROM account WHERE id = NEW.account_id FOR NO KEY UPDATE;
  IF NOT FOUND OR a.created_at = NEW.created_at THEN
    RETURN NULL;
  END IF;
  IF a.status <> 'hoat_dong' OR a.person_id IS DISTINCT FROM actor_person_id() THEN
    RAISE EXCEPTION 'chỉ chính chủ của tài khoản đang hoạt động gắn được Google vào tài khoản đã có'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_self_link_check';
  END IF;
  IF v_reason IS NULL THEN
    RAISE EXCEPTION 'gắn Google vào tài khoản đã có phải khai lý do'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'record_revision_reason_declared_check';
  END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY g.id), '[]'::jsonb) INTO v_lines
  FROM account_google_identity g WHERE g.account_id = NEW.account_id AND g.id <> NEW.id;
  INSERT INTO record_revision (target_table_code, target_row, before_image, after_image, reason, person_id)
  VALUES ('account', a.id,
          to_jsonb(a) || jsonb_build_object('account_google_identity', v_lines),
          to_jsonb(a) || jsonb_build_object('account_google_identity', v_lines || jsonb_build_array(to_jsonb(NEW))),
          v_reason, actor_person_id());
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION account_google_identity_link_guard() FROM PUBLIC;
CREATE TRIGGER account_google_identity_link_guard_trg AFTER INSERT ON account_google_identity
  FOR EACH ROW EXECUTE FUNCTION account_google_identity_link_guard();

-- Nhả khỏi yêu cầu chờ duyệt hay đã bị từ chối: chuyển sang tài khoản thật. Khỏi tài khoản đã duyệt là gỡ (U-157, chủ repo
-- 2026-12-25): chủ quán hoặc chính chủ, và tài khoản phải còn mật khẩu để có lối vào.
CREATE FUNCTION account_google_identity_release_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE a account%ROWTYPE;
BEGIN
  IF OLD.released_at IS NOT NULL THEN
    RAISE EXCEPTION 'liên kết Google đã nhả không được sửa'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_released_once_check';
  END IF;
  -- Khoá để lần duyệt cùng lúc phải xếp hàng. Duyệt SAU lần nhả thì cửa duyệt tự kiểm tài khoản còn lối vào (T-567); I-033/6 bắt chỗ sót.
  SELECT * INTO a FROM account WHERE id = OLD.account_id FOR NO KEY UPDATE;
  IF a.status IN ('hoat_dong', 'khoa') THEN
    IF NOT EXISTS (SELECT 1 FROM person p WHERE p.id = actor_person_id() AND (p.is_owner OR p.id = a.person_id)) THEN
      RAISE EXCEPTION 'chỉ chủ quán hoặc chính chủ gỡ được Google khỏi tài khoản đã duyệt'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_release_person_check';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM account_password w WHERE w.account_id = a.id) THEN
      RAISE EXCEPTION 'tài khoản chưa có mật khẩu, gỡ Google là mất lối vào'
        USING ERRCODE = 'check_violation', CONSTRAINT = 'account_google_identity_release_last_way_check';
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION account_google_identity_release_guard() FROM PUBLIC;
CREATE TRIGGER account_google_identity_release_guard_trg BEFORE UPDATE ON account_google_identity
  FOR EACH ROW EXECUTE FUNCTION account_google_identity_release_guard();

CREATE TRIGGER account_google_identity_record_revision_trg AFTER UPDATE ON account_google_identity
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

-- Vai ghi không đặt được created_at hay released_at lúc chèn: mốc tạo quyết định có vết hay không.
REVOKE INSERT, UPDATE ON account_google_identity FROM shop_app;
GRANT INSERT (account_id, google_sub_code) ON account_google_identity TO shop_app;
GRANT UPDATE (released_at) ON account_google_identity TO shop_app;

-- Gỡ Google kết thúc mọi phiên của tài khoản như đổi mật khẩu, bằng lý do riêng.
ALTER TABLE login_session
  DROP CONSTRAINT login_session_end_reason_check,
  ADD CONSTRAINT login_session_end_reason_check
    CHECK (end_reason IN ('dang_xuat', 'doi_mat_khau', 'dat_lai_mat_khau', 'khoa_tai_khoan', 'go_google'));
