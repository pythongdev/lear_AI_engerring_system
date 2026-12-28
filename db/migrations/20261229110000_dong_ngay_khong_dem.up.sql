-- TKY-18 — ADR-187 điểm 3. Ý định: docs/product/2-db/04-luoc-do-duong-tien.md §7.
-- Ngày bán quên đếm két: chủ quán đóng lại bằng một lý do. Đây là kết cục riêng cạnh reconciled_day: không số đếm, không số lệch, nên không nơi nào đọc
-- ra được là khớp. Có số đếm thì đi đường đối soát, không đi đường này.
CREATE TABLE uncounted_day (
  id bigint GENERATED ALWAYS AS IDENTITY,
  sale_date date NOT NULL,
  reason text COLLATE "vi-x-icu" NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uncounted_day_pkey PRIMARY KEY (id),
  CONSTRAINT uncounted_day_one_per_day_key UNIQUE (sale_date),
  CONSTRAINT uncounted_day_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT uncounted_day_reason_check CHECK (reason ~ '[^[:space:]]'),
  CONSTRAINT uncounted_day_reason_length_check CHECK (char_length(reason) <= 500),
  -- Chỉ ngày đã qua: hôm nay vẫn còn đếm được. Múi giờ quán lấy từ master_plan/shop-facts.md §1, cùng khuôn ADR-146.
  CONSTRAINT uncounted_day_past_check CHECK (sale_date < (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)
);

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER uncounted_day_record_revision_trg AFTER UPDATE ON uncounted_day
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON uncounted_day TO shop_app;
REVOKE UPDATE, DELETE, TRUNCATE ON uncounted_day FROM shop_app;

-- Cùng khoá ngày 309 với cửa ký và cửa đếm, nên không số đếm nào lọt vào giữa.
CREATE FUNCTION uncounted_day_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(309, NEW.sale_date - DATE '2000-01-01');
  IF EXISTS (SELECT 1 FROM cash_count c WHERE c.sale_date = NEW.sale_date) THEN
    RAISE EXCEPTION 'uncounted_day: ngày % đã có số đếm két', NEW.sale_date
      USING ERRCODE = 'check_violation', CONSTRAINT = 'uncounted_day_no_cash_count_check';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER uncounted_day_guard_trg BEFORE INSERT OR UPDATE ON uncounted_day
  FOR EACH ROW EXECUTE FUNCTION uncounted_day_guard();

-- Ngày đóng không đếm khoá số đếm và tiền đầu két như ngày đã đối soát, cùng tên từ chối. Thân lấy từ bước 51, thêm hai vế uncounted_day.
CREATE OR REPLACE FUNCTION cash_day_reconciled_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE d date[] := ARRAY[]::date[];
  x date;
BEGIN
  IF TG_OP = 'TRUNCATE' THEN
    IF EXISTS (SELECT 1 FROM reconciled_day) OR EXISTS (SELECT 1 FROM uncounted_day) THEN
      CASE TG_TABLE_NAME
        WHEN 'cash_count' THEN
          RAISE EXCEPTION '%: không được TRUNCATE khi có ngày đã đối soát xong', TG_TABLE_NAME
            USING ERRCODE = 'restrict_violation', CONSTRAINT = 'cash_count_reconciled_day_truncate_check';
        WHEN 'cash_count_line' THEN
          RAISE EXCEPTION '%: không được TRUNCATE khi có ngày đã đối soát xong', TG_TABLE_NAME
            USING ERRCODE = 'restrict_violation', CONSTRAINT = 'cash_count_line_reconciled_day_truncate_check';
        WHEN 'opening_float' THEN
          RAISE EXCEPTION '%: không được TRUNCATE khi có ngày đã đối soát xong', TG_TABLE_NAME
            USING ERRCODE = 'restrict_violation', CONSTRAINT = 'opening_float_reconciled_day_truncate_check';
        WHEN 'opening_float_line' THEN
          RAISE EXCEPTION '%: không được TRUNCATE khi có ngày đã đối soát xong', TG_TABLE_NAME
            USING ERRCODE = 'restrict_violation', CONSTRAINT = 'opening_float_line_reconciled_day_truncate_check';
      END CASE;
    END IF;
    RETURN NULL;
  END IF;

  -- Xét cả bản trước lẫn bản sau: không dời dòng ra khỏi hay vào một ngày đã ký.
  IF TG_TABLE_NAME IN ('cash_count', 'opening_float') THEN
    IF TG_OP <> 'INSERT' THEN d := array_append(d, OLD.sale_date); END IF;
    IF TG_OP <> 'DELETE' THEN d := array_append(d, NEW.sale_date); END IF;
  ELSIF TG_TABLE_NAME = 'cash_count_line' THEN
    IF TG_OP <> 'INSERT' THEN
      d := array_append(d, (SELECT sale_date FROM cash_count WHERE id = OLD.cash_count_id));
    END IF;
    IF TG_OP <> 'DELETE' THEN
      d := array_append(d, (SELECT sale_date FROM cash_count WHERE id = NEW.cash_count_id));
    END IF;
  ELSIF TG_TABLE_NAME = 'opening_float_line' THEN
    IF TG_OP <> 'INSERT' THEN
      d := array_append(d, (SELECT sale_date FROM opening_float WHERE id = OLD.opening_float_id));
    END IF;
    IF TG_OP <> 'DELETE' THEN
      d := array_append(d, (SELECT sale_date FROM opening_float WHERE id = NEW.opening_float_id));
    END IF;
  END IF;

  FOR x IN SELECT DISTINCT day FROM unnest(d) AS locked_days(day)
           WHERE day IS NOT NULL ORDER BY day LOOP
    PERFORM pg_advisory_xact_lock_shared(309, x - DATE '2000-01-01');
  END LOOP;

  IF EXISTS (
    SELECT 1 FROM reconciled_day r WHERE r.sale_date = ANY (d)
      AND (TG_TABLE_NAME IN ('opening_float', 'opening_float_line')
           OR NOT EXISTS (SELECT 1 FROM reconciled_day_reopening o WHERE o.reconciled_day_id = r.id))
  ) OR EXISTS (SELECT 1 FROM uncounted_day u WHERE u.sale_date = ANY (d)) THEN
    CASE TG_TABLE_NAME
      WHEN 'cash_count' THEN
        RAISE EXCEPTION '%: không được ghi số của ngày đã đối soát xong', TG_TABLE_NAME
          USING ERRCODE = 'restrict_violation', CONSTRAINT = 'cash_count_reconciled_day_locked_check';
      WHEN 'cash_count_line' THEN
        RAISE EXCEPTION '%: không được ghi số của ngày đã đối soát xong', TG_TABLE_NAME
          USING ERRCODE = 'restrict_violation', CONSTRAINT = 'cash_count_line_reconciled_day_locked_check';
      WHEN 'opening_float' THEN
        RAISE EXCEPTION '%: không được ghi số của ngày đã đối soát xong', TG_TABLE_NAME
          USING ERRCODE = 'restrict_violation', CONSTRAINT = 'opening_float_reconciled_day_locked_check';
      WHEN 'opening_float_line' THEN
        RAISE EXCEPTION '%: không được ghi số của ngày đã đối soát xong', TG_TABLE_NAME
          USING ERRCODE = 'restrict_violation', CONSTRAINT = 'opening_float_line_reconciled_day_locked_check';
    END CASE;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
