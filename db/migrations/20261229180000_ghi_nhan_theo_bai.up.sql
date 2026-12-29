-- DTN-02 — ghi nhận theo bài, dấu đã xem, phần học chọn thêm (ADR-189 điểm 4, 5, 6; I-031, I-057).
-- Ý định và ánh xạ: docs/product/2-db/57-luoc-do-ghi-nhan-theo-bai.md. Trạng thái của một bài là phép suy lúc đọc, không có cột nào cất nó.
ALTER TABLE training_record
  ADD COLUMN training_lesson_id bigint,
  -- Dấu lần gửi; ghi nhận không gắn bài có thể không mang.
  ADD COLUMN submission_code text;
ALTER TABLE training_record
  ADD CONSTRAINT training_record_training_lesson_fkey FOREIGN KEY (training_lesson_id) REFERENCES training_lesson (id),
  ADD CONSTRAINT training_record_lesson_has_rating_check CHECK (training_lesson_id IS NULL OR rating_code IS NOT NULL),
  ADD CONSTRAINT training_record_lesson_not_yet_has_remark_check
    CHECK (training_lesson_id IS NULL OR rating_code <> 'not_yet' OR remark IS NOT NULL),
  ADD CONSTRAINT training_record_submission_code_check
    CHECK (submission_code ~ '^[0-9a-f]{8,8}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{12,12}$'),
  ADD CONSTRAINT training_record_submission_code_key UNIQUE (submission_code);
CREATE INDEX training_record_training_lesson_id_idx ON training_record (training_lesson_id);

-- Người học tự bấm đã xem; người bấm lấy từ người thao tác, nên không có đường bấm hộ.
CREATE TABLE training_lesson_view (
  id bigint GENERATED ALWAYS AS IDENTITY,
  training_lesson_id bigint NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT training_lesson_view_pkey PRIMARY KEY (id),
  CONSTRAINT training_lesson_view_training_lesson_fkey FOREIGN KEY (training_lesson_id) REFERENCES training_lesson (id),
  CONSTRAINT training_lesson_view_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT training_lesson_view_person_lesson_key UNIQUE (person_id, training_lesson_id)
);
CREATE INDEX training_lesson_view_training_lesson_id_idx ON training_lesson_view (training_lesson_id);

-- Phần chủ quán chọn thêm cho một người. "chung" ai cũng học sẵn nên không chọn được.
CREATE TABLE training_section_choice (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  section_code text NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT training_section_choice_pkey PRIMARY KEY (id),
  CONSTRAINT training_section_choice_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  CONSTRAINT training_section_choice_section_code_check
    CHECK (section_code IN ('quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban', 'di_giao')),
  CONSTRAINT training_section_choice_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT training_section_choice_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT training_section_choice_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT training_section_choice_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
CREATE UNIQUE INDEX training_section_choice_one_live_key ON training_section_choice (worker_person_id, section_code) WHERE hidden_at IS NULL;
CREATE INDEX training_section_choice_worker_person_id_idx ON training_section_choice (worker_person_id);
CREATE INDEX training_section_choice_person_id_idx ON training_section_choice (person_id);
CREATE INDEX training_section_choice_hidden_by_person_id_idx ON training_section_choice (hidden_by_person_id);

-- QD-52: vết mọi lần sửa.
CREATE TRIGGER training_lesson_view_record_revision_trg AFTER UPDATE ON training_lesson_view
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
CREATE TRIGGER training_section_choice_record_revision_trg AFTER UPDATE ON training_section_choice
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

-- Bài và dấu lần gửi của một ghi nhận không đổi được: ghi nhầm bài thì ẩn rồi ghi lại (17-luoc-do-dao-tao.md §1).
GRANT SELECT, INSERT ON training_lesson_view, training_section_choice TO shop_app;
REVOKE UPDATE, DELETE ON training_lesson_view, training_section_choice FROM shop_app;
GRANT UPDATE (hidden_at, hidden_by_person_id) ON training_section_choice TO shop_app;
