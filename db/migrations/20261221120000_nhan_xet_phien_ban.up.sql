-- T-520 — ADR-168 · I-052. Ý định: docs/product/2-db/44-luoc-do-nhan-xet-phien-ban.md.
-- Nhận xét của một phiên bàn là hai sổ: sao của khách theo (phiên, khoá máy) và chữ của người quán. Chỉ trỏ tới
-- table_session và person; không bảng tiền nào trỏ tới chúng. Hạn hết ngày bán là luật của cửa (T-521), không ở đây.

-- Mã phiên cho khách (ADR-168 điểm 2): 32 chữ hex từ sha256 của một UUID ngẫu nhiên, cùng cách sinh mã QR (I-023).
-- DEFAULT biến thiên ⇒ ADD COLUMN tính lại cho TỪNG phiên đã có, nên phiên cũ nhận mã riêng trong chính lệnh này.
-- Tên không mang hậu tố _code (ADR-168 chốt tên), nên cột theo cách so chữ (QD-60) và hình neo hai đầu thay trần độ dài (QD-62).
ALTER TABLE table_session
  ADD COLUMN rating_ref text COLLATE "vi-x-icu" NOT NULL
    DEFAULT left(encode(sha256(convert_to(gen_random_uuid()::text, 'UTF8')), 'hex'), 32);
ALTER TABLE table_session ADD CONSTRAINT table_session_rating_ref_key UNIQUE (rating_ref);
ALTER TABLE table_session ADD CONSTRAINT table_session_rating_ref_shape_check
  CHECK ((rating_ref COLLATE "C") ~ '^[0-9a-f]{32,32}$');

-- Mã đã trao cho khách thì không đổi: khách giữ nó trong máy để chấm sau khi phiên đóng.
CREATE FUNCTION table_session_rating_ref_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF NEW.rating_ref IS DISTINCT FROM OLD.rating_ref THEN
    RAISE EXCEPTION 'mã chấm của phiên % không đổi được', OLD.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'table_session_rating_ref_fixed_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION table_session_rating_ref_guard() FROM PUBLIC;
CREATE TRIGGER table_session_rating_ref_guard_trg BEFORE UPDATE OF rating_ref ON table_session
  FOR EACH ROW EXECUTE FUNCTION table_session_rating_ref_guard();

-- Sao của khách (ADR-168 điểm 1 · 3). Chấm lại = đánh replaced_at dòng cũ rồi thêm dòng mới, cùng giao dịch.
CREATE TABLE table_session_rating (
  id bigint GENERATED ALWAYS AS IDENTITY,
  table_session_id bigint NOT NULL,
  -- UUID v4 trang QR tự sinh, cất bằng chữ như submission_code (QC-04 chưa có kiểu uuid); hình neo hai đầu thay trần độ dài.
  device_key text COLLATE "vi-x-icu" NOT NULL,
  stars integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  replaced_at timestamptz,
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  hidden_reason text COLLATE "vi-x-icu",
  CONSTRAINT table_session_rating_pkey PRIMARY KEY (id),
  CONSTRAINT table_session_rating_table_session_fkey FOREIGN KEY (table_session_id) REFERENCES table_session (id),
  CONSTRAINT table_session_rating_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT table_session_rating_device_key_shape_check
    CHECK ((device_key COLLATE "C") ~ '^[0-9a-f]{8,8}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{12,12}$'),
  CONSTRAINT table_session_rating_stars_check CHECK (stars BETWEEN 1 AND 5),
  CONSTRAINT table_session_rating_replaced_after_created_check CHECK (replaced_at IS NULL OR replaced_at >= created_at),
  CONSTRAINT table_session_rating_hidden_trio_check
    CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL) AND (hidden_at IS NULL) = (hidden_reason IS NULL)),
  CONSTRAINT table_session_rating_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at),
  CONSTRAINT table_session_rating_hidden_reason_not_blank_check CHECK (hidden_reason ~ '[^[:space:]]'),
  CONSTRAINT table_session_rating_hidden_reason_length_check CHECK (char_length(hidden_reason) <= 500)
);
CREATE UNIQUE INDEX table_session_rating_one_current_key ON table_session_rating (table_session_id, device_key)
  WHERE replaced_at IS NULL;
CREATE INDEX table_session_rating_table_session_id_idx ON table_session_rating (table_session_id);
CREATE INDEX table_session_rating_hidden_by_person_id_idx ON table_session_rating (hidden_by_person_id);

-- Ghi chú của người quán (ADR-168 điểm 6). Người viết lấy từ người của phiên đăng nhập.
CREATE TABLE table_session_note (
  id bigint GENERATED ALWAYS AS IDENTITY,
  table_session_id bigint NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  body text COLLATE "vi-x-icu" NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  hidden_reason text COLLATE "vi-x-icu",
  CONSTRAINT table_session_note_pkey PRIMARY KEY (id),
  CONSTRAINT table_session_note_table_session_fkey FOREIGN KEY (table_session_id) REFERENCES table_session (id),
  CONSTRAINT table_session_note_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT table_session_note_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT table_session_note_body_not_blank_check CHECK (body ~ '[^[:space:]]'),
  CONSTRAINT table_session_note_body_length_check CHECK (char_length(body) <= 500),
  CONSTRAINT table_session_note_hidden_trio_check
    CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL) AND (hidden_at IS NULL) = (hidden_reason IS NULL)),
  CONSTRAINT table_session_note_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at),
  CONSTRAINT table_session_note_hidden_reason_not_blank_check CHECK (hidden_reason ~ '[^[:space:]]'),
  CONSTRAINT table_session_note_hidden_reason_length_check CHECK (char_length(hidden_reason) <= 500)
);
CREATE INDEX table_session_note_table_session_id_idx ON table_session_note (table_session_id);
CREATE INDEX table_session_note_person_id_idx ON table_session_note (person_id);
CREATE INDEX table_session_note_hidden_by_person_id_idx ON table_session_note (hidden_by_person_id);

-- Thay và ẩn mỗi thứ một lần; không bỏ ẩn (ADR-168 điểm 3 · 8). Áp cho mọi vai, kể cả chủ lược đồ.
CREATE FUNCTION table_session_rating_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.replaced_at IS NOT NULL AND NEW.replaced_at IS DISTINCT FROM OLD.replaced_at THEN
    RAISE EXCEPTION 'lượt sao % đã bị thay, không đổi mốc thay được', OLD.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'table_session_rating_replaced_final_check';
  END IF;
  IF OLD.hidden_at IS NOT NULL AND (NEW.hidden_at, NEW.hidden_by_person_id, NEW.hidden_reason)
       IS DISTINCT FROM (OLD.hidden_at, OLD.hidden_by_person_id, OLD.hidden_reason) THEN
    RAISE EXCEPTION 'lượt sao % đã ẩn, không ẩn lại hay bỏ ẩn được', OLD.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'table_session_rating_hidden_final_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION table_session_rating_guard() FROM PUBLIC;
CREATE TRIGGER table_session_rating_guard_trg BEFORE UPDATE ON table_session_rating
  FOR EACH ROW EXECUTE FUNCTION table_session_rating_guard();

CREATE FUNCTION table_session_note_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.hidden_at IS NOT NULL AND (NEW.hidden_at, NEW.hidden_by_person_id, NEW.hidden_reason)
       IS DISTINCT FROM (OLD.hidden_at, OLD.hidden_by_person_id, OLD.hidden_reason) THEN
    RAISE EXCEPTION 'ghi chú % đã ẩn, không ẩn lại hay bỏ ẩn được', OLD.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'table_session_note_hidden_final_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION table_session_note_guard() FROM PUBLIC;
CREATE TRIGGER table_session_note_guard_trg BEFORE UPDATE ON table_session_note
  FOR EACH ROW EXECUTE FUNCTION table_session_note_guard();

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER table_session_rating_record_revision_trg AFTER UPDATE ON table_session_rating
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
CREATE TRIGGER table_session_note_record_revision_trg AFTER UPDATE ON table_session_note
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

-- Vai ghi: thêm, đọc; chỉ UPDATE mốc thay và ba cột ẩn; không xoá (QD-50).
GRANT SELECT, INSERT ON table_session_rating, table_session_note TO shop_app;
REVOKE UPDATE, DELETE ON table_session_rating, table_session_note FROM shop_app;
GRANT UPDATE (replaced_at, hidden_at, hidden_by_person_id, hidden_reason) ON table_session_rating TO shop_app;
GRANT UPDATE (hidden_at, hidden_by_person_id, hidden_reason) ON table_session_note TO shop_app;
