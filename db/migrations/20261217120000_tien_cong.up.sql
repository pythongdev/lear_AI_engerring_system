-- QLN-06 — ADR-166 · I-051. Ý định: docs/product/2-db/41-luoc-do-tien-cong.md.
-- Nhịp trả là cột của người; sổ tiền công chủ quán điền là bảng riêng, chỉ trỏ tới person, không nối két (lời §8.12 lượt
-- bốn điểm 1). Máy không cộng dòng thành lương.
ALTER TABLE person ADD COLUMN pay_rhythm_code text COLLATE "C";
ALTER TABLE person ADD CONSTRAINT person_pay_rhythm_check
  CHECK (pay_rhythm_code IS NULL OR pay_rhythm_code IN ('theo_ngay', 'theo_thang'));
ALTER TABLE person ADD CONSTRAINT person_pay_rhythm_not_owner_check CHECK (pay_rhythm_code IS NULL OR NOT is_owner);
-- person đã có UPDATE toàn bảng cho shop_app (QC-03) và trigger vết (QD-52): pay_rhythm_code dùng quyền sẵn có.

CREATE TABLE wage_entry (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  period_kind_code text COLLATE "C" NOT NULL,
  period_date date NOT NULL,
  amount_vnd bigint NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  voided_at timestamptz,
  voided_by_person_id bigint,
  CONSTRAINT wage_entry_pkey PRIMARY KEY (id),
  CONSTRAINT wage_entry_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  CONSTRAINT wage_entry_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT wage_entry_voided_by_person_fkey FOREIGN KEY (voided_by_person_id) REFERENCES person (id),
  CONSTRAINT wage_entry_period_kind_check CHECK (period_kind_code IN ('ngay', 'tuan')),
  CONSTRAINT wage_entry_positive_amount_check CHECK (amount_vnd > 0),
  -- ISO: thứ Bảy là 6. Kỳ tuần mang ngày thứ Bảy kết thúc tuần (ADR-166 điểm 2).
  CONSTRAINT wage_entry_week_ends_saturday_check CHECK (period_kind_code <> 'tuan' OR extract(isodow FROM period_date) = 6),
  CONSTRAINT wage_entry_voided_pair_check CHECK ((voided_at IS NULL) = (voided_by_person_id IS NULL)),
  CONSTRAINT wage_entry_voided_after_created_check CHECK (voided_at IS NULL OR voided_at >= created_at)
);
CREATE UNIQUE INDEX wage_entry_one_live_key ON wage_entry (worker_person_id, period_kind_code, period_date)
  WHERE voided_at IS NULL;
CREATE INDEX wage_entry_worker_person_id_idx ON wage_entry (worker_person_id);
CREATE INDEX wage_entry_created_by_person_id_idx ON wage_entry (created_by_person_id);
CREATE INDEX wage_entry_voided_by_person_id_idx ON wage_entry (voided_by_person_id);
CREATE INDEX wage_entry_period_date_idx ON wage_entry (period_date);

-- Người của dòng là người làm, không phải chủ quán; dòng đã bỏ không đổi (ADR-166 điểm 1 · 5).
CREATE FUNCTION wage_entry_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.voided_at IS NOT NULL THEN
    RAISE EXCEPTION 'dòng tiền công % đã bỏ, không đổi được', OLD.id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'wage_entry_voided_final_check';
  END IF;
  IF EXISTS (SELECT 1 FROM person WHERE id = NEW.worker_person_id AND is_owner) THEN
    RAISE EXCEPTION 'người % là chủ quán, không có tiền công', NEW.worker_person_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'wage_entry_worker_not_owner_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION wage_entry_guard() FROM PUBLIC;
CREATE TRIGGER wage_entry_guard_trg BEFORE INSERT OR UPDATE ON wage_entry
  FOR EACH ROW EXECUTE FUNCTION wage_entry_guard();

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER wage_entry_record_revision_trg AFTER UPDATE ON wage_entry
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON wage_entry TO shop_app;
REVOKE UPDATE, DELETE ON wage_entry FROM shop_app;
GRANT UPDATE (amount_vnd, voided_at, voided_by_person_id) ON wage_entry TO shop_app;
