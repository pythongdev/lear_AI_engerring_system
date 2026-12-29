-- DTN-01 — kho bài học theo vị trí (ADR-189 điểm 1, 2, 3, 7; I-056).
-- Ý định và ánh xạ: docs/product/2-db/56-luoc-do-bai-hoc.md.
CREATE TABLE training_lesson (
  id bigint GENERATED ALWAYS AS IDENTITY,
  -- Bảy phần: ai cũng học, năm trạm của station_job, đi giao.
  section_code text NOT NULL,
  name text COLLATE "vi-x-icu" NOT NULL,
  -- Mỗi dòng một bước.
  steps text COLLATE "vi-x-icu" NOT NULL,
  pass_criteria text COLLATE "vi-x-icu" NOT NULL,
  common_mistakes text COLLATE "vi-x-icu",
  -- Mã 11 ký tự của một video YouTube, không phải link.
  youtube_code text,
  -- Số lần sửa cộng một; trigger tăng, người sửa gửi lại số đã đọc để không đè lần sửa của người khác.
  version bigint NOT NULL DEFAULT 1,
  submission_code text NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT training_lesson_pkey PRIMARY KEY (id),
  CONSTRAINT training_lesson_section_code_check
    CHECK (section_code IN ('chung', 'quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban', 'di_giao')),
  CONSTRAINT training_lesson_name_not_blank_check CHECK (name ~ '[^[:space:]]'),
  CONSTRAINT training_lesson_name_length_check CHECK (char_length(name) <= 100),
  CONSTRAINT training_lesson_steps_not_blank_check CHECK (steps ~ '[^[:space:]]'),
  CONSTRAINT training_lesson_steps_length_check CHECK (char_length(steps) <= 5000),
  CONSTRAINT training_lesson_pass_criteria_not_blank_check CHECK (pass_criteria ~ '[^[:space:]]'),
  CONSTRAINT training_lesson_pass_criteria_length_check CHECK (char_length(pass_criteria) <= 5000),
  CONSTRAINT training_lesson_common_mistakes_not_blank_check CHECK (common_mistakes ~ '[^[:space:]]'),
  CONSTRAINT training_lesson_common_mistakes_length_check CHECK (char_length(common_mistakes) <= 5000),
  CONSTRAINT training_lesson_youtube_code_check CHECK (youtube_code ~ '^[A-Za-z0-9_-]{11,11}$'),
  CONSTRAINT training_lesson_version_check CHECK (version >= 1),
  CONSTRAINT training_lesson_submission_code_check
    CHECK (submission_code ~ '^[0-9a-f]{8,8}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{12,12}$'),
  CONSTRAINT training_lesson_submission_code_key UNIQUE (submission_code),
  CONSTRAINT training_lesson_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT training_lesson_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT training_lesson_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT training_lesson_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
CREATE INDEX training_lesson_person_id_idx ON training_lesson (person_id);
CREATE INDEX training_lesson_hidden_by_person_id_idx ON training_lesson (hidden_by_person_id);

-- Mọi đường sửa đều tăng số bản, kể cả chủ lược đồ sửa tay; lần sửa không đổi gì thì giữ nguyên.
CREATE FUNCTION training_lesson_version_bump() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  NEW.version := OLD.version;
  IF to_jsonb(NEW) <> to_jsonb(OLD) THEN
    NEW.version := OLD.version + 1;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION training_lesson_version_bump() FROM PUBLIC;
CREATE TRIGGER training_lesson_version_bump_trg BEFORE UPDATE ON training_lesson
  FOR EACH ROW EXECUTE FUNCTION training_lesson_version_bump();

-- QD-52: vết mọi lần sửa.
CREATE TRIGGER training_lesson_record_revision_trg AFTER UPDATE ON training_lesson
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON training_lesson TO shop_app;
REVOKE UPDATE, DELETE ON training_lesson FROM shop_app;
GRANT UPDATE (section_code, name, steps, pass_criteria, common_mistakes, youtube_code, hidden_at, hidden_by_person_id)
  ON training_lesson TO shop_app;
