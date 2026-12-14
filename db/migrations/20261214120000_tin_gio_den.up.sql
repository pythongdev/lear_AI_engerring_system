-- QLN-02 — ADR-160 điểm 1 · 2, I-050. Ý định: docs/product/2-db/37-luoc-do-tin-gio-den.md.
-- Một dòng mỗi tin giờ đến chủ quán gửi; tin mới thay tin cũ bằng mốc replaced_at, không xoá dòng.
-- Xác nhận không ghi attendance_day: ô *có đi làm* chủ quán vẫn tự tick (shop-facts §8.12 điểm 1).
CREATE TABLE arrival_notice (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  work_date date NOT NULL,
  arrive_at timestamptz NOT NULL,
  submission_code text NOT NULL,
  sent_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  sent_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  confirmed_at timestamptz,
  confirmed_by_person_id bigint,
  replaced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT arrival_notice_pkey PRIMARY KEY (id),
  CONSTRAINT arrival_notice_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  CONSTRAINT arrival_notice_sent_by_person_fkey FOREIGN KEY (sent_by_person_id) REFERENCES person (id),
  CONSTRAINT arrival_notice_confirmed_by_person_fkey FOREIGN KEY (confirmed_by_person_id) REFERENCES person (id),
  CONSTRAINT arrival_notice_submission_code_key UNIQUE (submission_code),
  CONSTRAINT arrival_notice_submission_code_check
    CHECK (btrim(submission_code) <> '' AND char_length(submission_code) <= 100),
  CONSTRAINT arrival_notice_confirmed_by_iff_confirmed_check
    CHECK ((confirmed_at IS NULL) = (confirmed_by_person_id IS NULL)),
  -- Chỉ chính người nhận xác nhận (I-050 vế 2).
  CONSTRAINT arrival_notice_confirmed_by_worker_check
    CHECK (confirmed_by_person_id IS NULL OR confirmed_by_person_id = worker_person_id),
  CONSTRAINT arrival_notice_confirmed_after_sent_check
    CHECK (confirmed_at IS NULL OR confirmed_at >= sent_at),
  CONSTRAINT arrival_notice_replaced_after_sent_check
    CHECK (replaced_at IS NULL OR replaced_at >= sent_at)
);

-- Một người, một ngày làm, nhiều nhất một tin đang hiệu lực (I-050 vế 1).
CREATE UNIQUE INDEX arrival_notice_one_live_key
  ON arrival_notice (worker_person_id, work_date) WHERE replaced_at IS NULL;
CREATE INDEX arrival_notice_work_date_idx ON arrival_notice (work_date);
CREATE INDEX arrival_notice_worker_person_id_idx ON arrival_notice (worker_person_id);
CREATE INDEX arrival_notice_sent_by_person_id_idx ON arrival_notice (sent_by_person_id);
CREATE INDEX arrival_notice_confirmed_by_person_id_idx ON arrival_notice (confirmed_by_person_id);

CREATE FUNCTION arrival_notice_update_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.confirmed_at IS NOT NULL AND
     (OLD.confirmed_at IS DISTINCT FROM NEW.confirmed_at OR
      OLD.confirmed_by_person_id IS DISTINCT FROM NEW.confirmed_by_person_id) THEN
    RAISE EXCEPTION 'tin giờ đến đã xác nhận không thể đổi hoặc bỏ xác nhận'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'arrival_notice_confirmed_once_check';
  END IF;
  IF OLD.replaced_at IS NOT NULL AND OLD.replaced_at IS DISTINCT FROM NEW.replaced_at THEN
    RAISE EXCEPTION 'tin giờ đến đã bị thay không thể đổi hoặc bỏ mốc thay'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'arrival_notice_replaced_once_check';
  END IF;
  -- I-050 vế 3: chỉ tin đang hiệu lực nhận xác nhận.
  IF OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL AND OLD.replaced_at IS NOT NULL THEN
    RAISE EXCEPTION 'tin giờ đến đã bị thay bằng tin mới, không nhận xác nhận'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'arrival_notice_confirm_live_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION arrival_notice_update_guard() FROM PUBLIC;
CREATE TRIGGER arrival_notice_update_check BEFORE UPDATE ON arrival_notice
  FOR EACH ROW EXECUTE FUNCTION arrival_notice_update_guard();

CREATE TRIGGER arrival_notice_record_revision_trg AFTER UPDATE ON arrival_notice
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

-- QD-50: không DELETE/TRUNCATE. Thu UPDATE toàn bảng rồi chỉ cấp ba cột của xác nhận và thay tin.
GRANT SELECT, INSERT ON arrival_notice TO shop_app;
REVOKE UPDATE ON arrival_notice FROM shop_app;
GRANT UPDATE (confirmed_at, confirmed_by_person_id, replaced_at) ON arrival_notice TO shop_app;
