-- NV-04 — đánh giá theo kỳ và sổ ghi chú của chủ quán (ADR-150 điểm 3–4).
-- Ý định và ánh xạ: docs/product/2-db/33-luoc-do-danh-gia-ghi-chu.md.
CREATE TABLE staff_review (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  period_code text NOT NULL,
  period_start_date date NOT NULL,
  rating_code text NOT NULL,
  remark text COLLATE "vi-x-icu",
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT staff_review_pkey PRIMARY KEY (id),
  CONSTRAINT staff_review_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  CONSTRAINT staff_review_period_code_check CHECK (period_code IN ('day', 'week', 'month')),
  CONSTRAINT staff_review_period_start_check CHECK (
    (period_code <> 'week' OR extract(isodow FROM period_start_date) = 1)
    AND (period_code <> 'month' OR extract(day FROM period_start_date) = 1)),
  CONSTRAINT staff_review_rating_code_check CHECK (rating_code IN ('good', 'ok', 'needs_work')),
  CONSTRAINT staff_review_remark_check CHECK (remark IS NULL OR btrim(remark) <> ''),
  CONSTRAINT staff_review_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT staff_review_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT staff_review_hidden_by_iff_hidden_check
    CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT staff_review_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);

CREATE UNIQUE INDEX staff_review_one_live_per_worker_period_key
  ON staff_review (worker_person_id, period_code, period_start_date) WHERE hidden_at IS NULL;

CREATE TABLE staff_note (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  body text COLLATE "vi-x-icu" NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT staff_note_pkey PRIMARY KEY (id),
  CONSTRAINT staff_note_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  CONSTRAINT staff_note_body_check CHECK (btrim(body) <> ''),
  CONSTRAINT staff_note_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT staff_note_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT staff_note_hidden_by_iff_hidden_check
    CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT staff_note_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);

-- QD-52: mỗi lần sửa/ẩn có vết chung; quyền chỉ chủ quán đọc thuộc tầng 3 (NV-07).
CREATE TRIGGER staff_review_record_revision_trg AFTER UPDATE ON staff_review
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
CREATE TRIGGER staff_note_record_revision_trg AFTER UPDATE ON staff_note
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

-- QC-03 cấp quyền mặc định; thu UPDATE toàn bảng để chỉ sửa đúng các cột đã chốt.
-- QD-50: không cấp DELETE/TRUNCATE; QD-51: khoá ngoại không dây chuyền.
GRANT SELECT, INSERT ON staff_review, staff_note TO shop_app;
REVOKE UPDATE ON staff_review FROM shop_app;
GRANT UPDATE (rating_code, remark, hidden_at, hidden_by_person_id) ON staff_review TO shop_app;
REVOKE UPDATE ON staff_note FROM shop_app;
GRANT UPDATE (hidden_at, hidden_by_person_id) ON staff_note TO shop_app;
