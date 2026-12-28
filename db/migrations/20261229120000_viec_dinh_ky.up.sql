-- TKY-20 — ADR-187 điểm 6. Ý định: docs/product/2-db/51-luoc-do-viec-dinh-ky.md.
-- Việc lặp lại của quán và những lần đã làm. Ngày hẹn tính lúc đọc từ lần gần nhất nên không có cột nào cất nó; không có sẵn việc nào.
CREATE TABLE recurring_task (
  id bigint GENERATED ALWAYS AS IDENTITY,
  name text COLLATE "vi-x-icu" NOT NULL,
  interval_days integer NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT recurring_task_pkey PRIMARY KEY (id),
  CONSTRAINT recurring_task_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT recurring_task_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT recurring_task_name_check CHECK (char_length(name) BETWEEN 1 AND 100 AND name ~ '[^[:space:]]'),
  CONSTRAINT recurring_task_interval_check CHECK (interval_days BETWEEN 1 AND 3660),
  CONSTRAINT recurring_task_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT recurring_task_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
-- Hai việc đang nhắc không trùng tên; việc đã ẩn nhường lại tên.
CREATE UNIQUE INDEX recurring_task_name_key ON recurring_task (name) WHERE hidden_at IS NULL;
CREATE INDEX recurring_task_created_by_person_id_idx ON recurring_task (created_by_person_id);
CREATE INDEX recurring_task_hidden_by_person_id_idx ON recurring_task (hidden_by_person_id);

CREATE TABLE recurring_task_completion (
  id bigint GENERATED ALWAYS AS IDENTITY,
  recurring_task_id bigint NOT NULL,
  done_date date NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  voided_at timestamptz,
  voided_by_person_id bigint,
  CONSTRAINT recurring_task_completion_pkey PRIMARY KEY (id),
  CONSTRAINT recurring_task_completion_task_fkey FOREIGN KEY (recurring_task_id) REFERENCES recurring_task (id),
  CONSTRAINT recurring_task_completion_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT recurring_task_completion_voided_by_person_fkey FOREIGN KEY (voided_by_person_id) REFERENCES person (id),
  -- Múi giờ quán lấy từ master_plan/shop-facts.md §1, cùng khuôn ADR-146. Đã làm thì không ở ngày chưa tới.
  CONSTRAINT recurring_task_completion_not_future_check CHECK (done_date <= (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date),
  CONSTRAINT recurring_task_completion_voided_pair_check CHECK ((voided_at IS NULL) = (voided_by_person_id IS NULL)),
  CONSTRAINT recurring_task_completion_voided_after_created_check CHECK (voided_at IS NULL OR voided_at >= created_at)
);
-- Đánh dấu hai lần một ngày vẫn là một lần làm.
CREATE UNIQUE INDEX recurring_task_completion_one_a_day_key ON recurring_task_completion (recurring_task_id, done_date) WHERE voided_at IS NULL;
CREATE INDEX recurring_task_completion_task_id_idx ON recurring_task_completion (recurring_task_id);
CREATE INDEX recurring_task_completion_created_by_person_id_idx ON recurring_task_completion (created_by_person_id);
CREATE INDEX recurring_task_completion_voided_by_person_id_idx ON recurring_task_completion (voided_by_person_id);

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER recurring_task_record_revision_trg AFTER UPDATE ON recurring_task
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
CREATE TRIGGER recurring_task_completion_record_revision_trg AFTER UPDATE ON recurring_task_completion
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON recurring_task, recurring_task_completion TO shop_app;
REVOKE UPDATE, DELETE ON recurring_task, recurring_task_completion FROM shop_app;
GRANT UPDATE (name, interval_days, hidden_at, hidden_by_person_id) ON recurring_task TO shop_app;
GRANT UPDATE (voided_at, voided_by_person_id) ON recurring_task_completion TO shop_app;
