-- QLN-04 — ADR-163. Ý định: docs/product/2-db/39-luoc-do-nhac-nhanh.md.
-- Sổ câu nhắc nhanh của chủ quán (sửa chữ và ẩn là UPDATE có vết, không xoá) và lượt gửi một câu tới mọi người làm.
-- Tin của lượt gửi đi vào station_message qua cửa hoptin/ghi; bảng tin không trỏ tới đây (I-038).
CREATE TABLE quick_reminder (
  id bigint GENERATED ALWAYS AS IDENTITY,
  body text COLLATE "vi-x-icu" NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT quick_reminder_pkey PRIMARY KEY (id),
  CONSTRAINT quick_reminder_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT quick_reminder_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT quick_reminder_body_check CHECK (char_length(body) BETWEEN 1 AND 500 AND body ~ '[^[:space:]]'),
  CONSTRAINT quick_reminder_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT quick_reminder_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
CREATE INDEX quick_reminder_created_by_person_id_idx ON quick_reminder (created_by_person_id);
CREATE INDEX quick_reminder_hidden_by_person_id_idx ON quick_reminder (hidden_by_person_id);

CREATE TABLE quick_reminder_send (
  id bigint GENERATED ALWAYS AS IDENTITY,
  quick_reminder_id bigint NOT NULL,
  submission_code text COLLATE "C" NOT NULL,
  sender_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT quick_reminder_send_pkey PRIMARY KEY (id),
  CONSTRAINT quick_reminder_send_quick_reminder_fkey FOREIGN KEY (quick_reminder_id) REFERENCES quick_reminder (id),
  CONSTRAINT quick_reminder_send_sender_person_fkey FOREIGN KEY (sender_person_id) REFERENCES person (id),
  CONSTRAINT quick_reminder_send_submission_code_check CHECK (submission_code ~ '[^[:space:]]'),
  CONSTRAINT quick_reminder_send_submission_code_key UNIQUE (submission_code)
);
CREATE INDEX quick_reminder_send_quick_reminder_id_idx ON quick_reminder_send (quick_reminder_id);
CREATE INDEX quick_reminder_send_sender_person_id_idx ON quick_reminder_send (sender_person_id);

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER quick_reminder_record_revision_trg AFTER UPDATE ON quick_reminder
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
CREATE TRIGGER quick_reminder_send_record_revision_trg AFTER UPDATE ON quick_reminder_send
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON quick_reminder TO shop_app;
REVOKE UPDATE, DELETE ON quick_reminder FROM shop_app;
GRANT UPDATE (body, hidden_at, hidden_by_person_id) ON quick_reminder TO shop_app;
GRANT SELECT, INSERT ON quick_reminder_send TO shop_app;
REVOKE UPDATE, DELETE ON quick_reminder_send FROM shop_app;
