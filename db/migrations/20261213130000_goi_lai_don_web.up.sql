-- T-461 — danh sách Cần gọi lại cho đơn web bị quán bỏ (ADR-159 điểm 1–2).
-- Ý định: docs/product/2-db/36-luoc-do-goi-lai-don-web.md.

CREATE TABLE sales_order_callback (
  id                  bigint GENERATED ALWAYS AS IDENTITY,
  sales_order_id      bigint NOT NULL,
  cancel_kind_code    text NOT NULL,
  listed_at           timestamptz NOT NULL DEFAULT now(),
  called_at           timestamptz,
  called_by_person_id bigint,
  call_outcome_code   text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sales_order_callback_pkey PRIMARY KEY (id),
  CONSTRAINT sales_order_callback_sales_order_fkey
    FOREIGN KEY (sales_order_id) REFERENCES sales_order (id),
  CONSTRAINT sales_order_callback_sales_order_key UNIQUE (sales_order_id),
  CONSTRAINT sales_order_callback_called_by_person_fkey
    FOREIGN KEY (called_by_person_id) REFERENCES person (id),
  CONSTRAINT sales_order_callback_cancel_kind_code_check
    CHECK (cancel_kind_code IN ('rejected', 'cancelled')),
  CONSTRAINT sales_order_callback_call_outcome_code_check
    CHECK (call_outcome_code IN ('reached', 'no_answer')),
  CONSTRAINT sales_order_callback_call_all_or_none_check
    CHECK (num_nonnulls(called_at, called_by_person_id, call_outcome_code) IN (0, 3)),
  CONSTRAINT sales_order_callback_called_after_listed_check
    CHECK (called_at IS NULL OR called_at >= listed_at)
);

CREATE INDEX sales_order_callback_pending_idx
  ON sales_order_callback (listed_at) WHERE called_at IS NULL;
CREATE INDEX sales_order_callback_called_by_person_idx
  ON sales_order_callback (called_by_person_id);

CREATE FUNCTION sales_order_callback_listing() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.status <> 'cancelled' AND NEW.status = 'cancelled'
     AND NEW.channel_code IN ('delivery', 'pickup') THEN
    INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code)
    VALUES (NEW.id, CASE WHEN OLD.status = 'pending_confirmation' THEN 'rejected' ELSE 'cancelled' END)
    ON CONFLICT (sales_order_id) DO NOTHING;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION sales_order_callback_listing() FROM PUBLIC;

CREATE TRIGGER sales_order_callback_listing_trg
  AFTER UPDATE OF status ON sales_order
  FOR EACH ROW EXECUTE FUNCTION sales_order_callback_listing();

CREATE FUNCTION sales_order_callback_called_once_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.called_at IS NOT NULL
     AND (NEW.called_at, NEW.called_by_person_id, NEW.call_outcome_code)
         IS DISTINCT FROM (OLD.called_at, OLD.called_by_person_id, OLD.call_outcome_code) THEN
    RAISE EXCEPTION 'lần gọi đầu tiên không được sửa hay bỏ'
      USING ERRCODE = 'check_violation', CONSTRAINT = 'sales_order_callback_called_once_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION sales_order_callback_called_once_guard() FROM PUBLIC;

CREATE TRIGGER sales_order_callback_called_once_trg
  BEFORE UPDATE OF called_at, called_by_person_id, call_outcome_code ON sales_order_callback
  FOR EACH ROW EXECUTE FUNCTION sales_order_callback_called_once_guard();

CREATE TRIGGER sales_order_callback_record_revision_trg
  AFTER UPDATE ON sales_order_callback
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

-- QC-03 cấp SELECT · INSERT · UPDATE mặc định. Chỉ đọc, và chỉ ghi bộ ba lúc gọi.
-- QD-50: không xoá dòng hay xoá toàn bảng.
REVOKE INSERT, DELETE, TRUNCATE ON sales_order_callback FROM shop_app;
REVOKE UPDATE ON sales_order_callback FROM shop_app;
GRANT SELECT ON sales_order_callback TO shop_app;
GRANT UPDATE (called_at, called_by_person_id, call_outcome_code) ON sales_order_callback TO shop_app;
