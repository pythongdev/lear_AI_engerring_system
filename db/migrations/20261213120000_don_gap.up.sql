-- T-446 — ADR-158 điểm 1 · 3. Ý định: docs/product/2-db/35-luoc-do-don-gap.md.
-- Một dòng mỗi lần bấm; bỏ dấu ghi lại, không xoá dòng.
CREATE TABLE sales_order_urgency (
  id bigint GENERATED ALWAYS AS IDENTITY,
  sales_order_id bigint NOT NULL,
  reason_code text NOT NULL,
  marked_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  marked_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  cleared_at timestamptz,
  cleared_by_person_id bigint,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sales_order_urgency_pkey PRIMARY KEY (id),
  CONSTRAINT sales_order_urgency_sales_order_fkey
    FOREIGN KEY (sales_order_id) REFERENCES sales_order (id),
  CONSTRAINT sales_order_urgency_marked_by_person_fkey
    FOREIGN KEY (marked_by_person_id) REFERENCES person (id),
  CONSTRAINT sales_order_urgency_cleared_by_person_fkey
    FOREIGN KEY (cleared_by_person_id) REFERENCES person (id),
  CONSTRAINT sales_order_urgency_reason_code_check CHECK (reason_code IN ('staff', 'late_pickup')),
  CONSTRAINT sales_order_urgency_cleared_by_iff_cleared_check
    CHECK ((cleared_at IS NULL) = (cleared_by_person_id IS NULL)),
  CONSTRAINT sales_order_urgency_cleared_after_marked_check
    CHECK (cleared_at IS NULL OR cleared_at >= marked_at)
);

CREATE UNIQUE INDEX sales_order_urgency_one_live_key
  ON sales_order_urgency (sales_order_id) WHERE cleared_at IS NULL;
CREATE INDEX sales_order_urgency_marked_by_person_id_idx
  ON sales_order_urgency (marked_by_person_id);
CREATE INDEX sales_order_urgency_cleared_by_person_id_idx
  ON sales_order_urgency (cleared_by_person_id);

CREATE FUNCTION sales_order_urgency_order_state_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
DECLARE order_status text;
BEGIN
  SELECT status INTO order_status FROM sales_order WHERE id = NEW.sales_order_id;
  IF FOUND AND order_status NOT IN ('confirmed', 'in_progress') THEN
    RAISE EXCEPTION 'chỉ đơn đã xác nhận, chưa xong mới được đánh dấu gấp'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'sales_order_urgency_order_state_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION sales_order_urgency_order_state_guard() FROM PUBLIC;
CREATE TRIGGER sales_order_urgency_order_state_check BEFORE INSERT ON sales_order_urgency
  FOR EACH ROW EXECUTE FUNCTION sales_order_urgency_order_state_guard();

CREATE FUNCTION sales_order_urgency_cleared_once_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.cleared_at IS NOT NULL AND
     (OLD.cleared_at IS DISTINCT FROM NEW.cleared_at OR
      OLD.cleared_by_person_id IS DISTINCT FROM NEW.cleared_by_person_id) THEN
    RAISE EXCEPTION 'dấu gấp đã bỏ không thể đổi hoặc bỏ mốc/người bỏ'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'sales_order_urgency_cleared_once_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION sales_order_urgency_cleared_once_guard() FROM PUBLIC;
CREATE TRIGGER sales_order_urgency_cleared_once_check BEFORE UPDATE ON sales_order_urgency
  FOR EACH ROW EXECUTE FUNCTION sales_order_urgency_cleared_once_guard();

CREATE TRIGGER sales_order_urgency_record_revision_trg AFTER UPDATE ON sales_order_urgency
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

CREATE TYPE sales_order_queue_position AS (
  is_regular boolean,
  at timestamptz,
  sales_order_id bigint
);

-- Đây là chỗ duy nhất định nghĩa thứ tự hàng (ADR-158 điểm 3).
CREATE FUNCTION sales_order_queue_key(p_sales_order_id bigint)
RETURNS sales_order_queue_position
LANGUAGE plpgsql STABLE SET search_path = shop, pg_temp AS $$
DECLARE queue_at timestamptz;
BEGIN
  SELECT marked_at INTO queue_at
  FROM sales_order_urgency
  WHERE sales_order_id = p_sales_order_id AND cleared_at IS NULL;
  IF FOUND THEN
    RETURN ROW(false, queue_at, p_sales_order_id)::sales_order_queue_position;
  END IF;

  SELECT created_at INTO queue_at FROM sales_order WHERE id = p_sales_order_id;
  RETURN ROW(true, queue_at, p_sales_order_id)::sales_order_queue_position;
END $$;
REVOKE ALL ON FUNCTION sales_order_queue_key(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sales_order_queue_key(bigint) TO shop_app;

-- QD-50: không DELETE/TRUNCATE. Thu UPDATE toàn bảng rồi chỉ cấp cặp cột bỏ dấu.
GRANT SELECT, INSERT ON sales_order_urgency TO shop_app;
REVOKE UPDATE ON sales_order_urgency FROM shop_app;
GRANT UPDATE (cleared_at, cleared_by_person_id) ON sales_order_urgency TO shop_app;
