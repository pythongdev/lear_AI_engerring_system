-- TQ3-18 — ADR-182 điểm 1–3 · I-027, I-050, I-053. Ý định: docs/product/2-db/45-luoc-do-gio-ve-muc-gio.md.
-- Hai cột giờ trống được, không DEFAULT: tin và ô cũ giữ NULL, không suy giờ về từ lúc máy ghi.
ALTER TABLE arrival_notice ADD COLUMN leave_at timestamptz;
ALTER TABLE arrival_notice ADD CONSTRAINT arrival_notice_leave_after_arrive_check
  CHECK (leave_at IS NULL OR leave_at > arrive_at);
-- Không cấp UPDATE leave_at: đổi giờ hẹn về là gửi tin mới thay tin cũ (I-050).

ALTER TABLE attendance_day ADD COLUMN left_at timestamptz;
ALTER TABLE attendance_day ADD CONSTRAINT attendance_day_left_after_arrived_check
  CHECK (left_at IS NULL OR arrived_at IS NULL OR left_at > arrived_at);
-- Giờ thuộc ngày làm theo múi giờ quán và không ở tương lai: backend kiểm (tầng 3), như arrived_at.

-- Ô đã huỷ, hay đang huỷ trong chính câu này, không nhận hay đổi giờ về, kể cả lúc chèn. Hàm chỉ đọc dòng và từ chối (I-027).
CREATE FUNCTION attendance_day_left_at_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  -- Lúc chèn, OLD là bản ghi rỗng: mọi cột đọc ra NULL.
  IF NEW.left_at IS DISTINCT FROM OLD.left_at
     AND (OLD.cancelled_at IS NOT NULL OR NEW.cancelled_at IS NOT NULL) THEN
    RAISE EXCEPTION 'ô chấm công % đã huỷ, không ghi được giờ về', NEW.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'attendance_day_left_at_live_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION attendance_day_left_at_guard() FROM PUBLIC;
CREATE TRIGGER attendance_day_left_at_guard_trg BEFORE INSERT OR UPDATE ON attendance_day
  FOR EACH ROW EXECUTE FUNCTION attendance_day_left_at_guard();
GRANT UPDATE (left_at) ON attendance_day TO shop_app;

-- Mức mỗi giờ có ngày hiệu lực: tăng mức là thêm dòng, nên gợi ý của ngày cũ không đổi (ADR-182 điểm 3).
CREATE TABLE hourly_rate (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  effective_date date NOT NULL,
  amount_vnd bigint NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  voided_at timestamptz,
  voided_by_person_id bigint,
  CONSTRAINT hourly_rate_pkey PRIMARY KEY (id),
  CONSTRAINT hourly_rate_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  CONSTRAINT hourly_rate_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT hourly_rate_voided_by_person_fkey FOREIGN KEY (voided_by_person_id) REFERENCES person (id),
  CONSTRAINT hourly_rate_positive_amount_check CHECK (amount_vnd > 0),
  CONSTRAINT hourly_rate_voided_pair_check CHECK ((voided_at IS NULL) = (voided_by_person_id IS NULL)),
  CONSTRAINT hourly_rate_voided_after_created_check CHECK (voided_at IS NULL OR voided_at >= created_at)
);
-- Cũng phục vụ câu đọc mức của một ngày: dòng sống có ngày hiệu lực muộn nhất không sau ngày ấy.
CREATE UNIQUE INDEX hourly_rate_one_live_key ON hourly_rate (worker_person_id, effective_date)
  WHERE voided_at IS NULL;
CREATE INDEX hourly_rate_worker_person_id_idx ON hourly_rate (worker_person_id);
CREATE INDEX hourly_rate_created_by_person_id_idx ON hourly_rate (created_by_person_id);
CREATE INDEX hourly_rate_voided_by_person_id_idx ON hourly_rate (voided_by_person_id);

CREATE FUNCTION hourly_rate_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.voided_at IS NOT NULL THEN
    RAISE EXCEPTION 'mức mỗi giờ % đã bỏ, không đổi được', OLD.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'hourly_rate_voided_final_check';
  END IF;
  IF EXISTS (SELECT 1 FROM person WHERE id = NEW.worker_person_id AND is_owner) THEN
    RAISE EXCEPTION 'người % là chủ quán, không có mức mỗi giờ', NEW.worker_person_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'hourly_rate_worker_not_owner_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION hourly_rate_guard() FROM PUBLIC;
CREATE TRIGGER hourly_rate_guard_trg BEFORE INSERT OR UPDATE ON hourly_rate
  FOR EACH ROW EXECUTE FUNCTION hourly_rate_guard();

-- QD-52: vết mọi lần sửa. arrival_notice và attendance_day đã mang trigger này.
CREATE TRIGGER hourly_rate_record_revision_trg AFTER UPDATE ON hourly_rate
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON hourly_rate TO shop_app;
REVOKE UPDATE, DELETE ON hourly_rate FROM shop_app;
GRANT UPDATE (amount_vnd, voided_at, voided_by_person_id) ON hourly_rate TO shop_app;
